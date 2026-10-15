# Synthesized Design Principles

> **Distilled from**: 15 Tier 1 brands (Stripe, Linear, Apple, Nike, Ferrari, Vercel, Cursor, Notion, Tesla, Uber, Raycast, Resend, Shopify, PlayStation, Spotify)
> **Purpose**: Cross-cutting design intelligence for AI agent output — Craft work, creative production, design critique. Not a style guide for one brand. A pattern library for *thinking about design*.
> **Last updated**: 2026-04-16

---

## 1. Typography Mastery

### Weight Is Voice
Every premium brand picks ONE signature weight and builds identity around it.

| Weight | Brand | Effect |
|--------|-------|--------|
| 300 | Stripe | Quiet confidence — "we don't need to shout" |
| 330 | Shopify | Featherweight projected light on dark |
| 510 | Linear | Precision between regular and medium — deliberate tension |
| 600 | Apple | Cinematic authority in headlines |
| 700 | Uber | Blunt, binary, no ambiguity |

**Rule**: Pick one weight for display. Use at most 2-3 weights total. More weights = weaker voice.

### Tracking Systems
Letter-spacing is not decoration — it's spatial control.

- **Negative tracking for compression**: Vercel uses -2.4px to -2.88px on headlines. This creates density and seriousness. Works on large type only.
- **Positive tracking for dark backgrounds**: Raycast adds +0.3px to +0.5px on dark. Counterintuitive but correct — dark backgrounds optically tighten letterforms.
- **Zero tracking as default**: Most brands leave body copy at 0. Touching body tracking is almost always wrong.

**Rule**: Headlines can compress. Body stays neutral. Dark backgrounds may need expansion. Never add tracking "for style."

### Optical Sizing
Premium typography adjusts rendering per context, not just scale.

- Apple: SF Pro switches optical metrics at size thresholds
- Stripe: ss01 stylistic set activates alternate glyphs for brand feel
- Cursor: Three entirely different typefaces (gothic, serif, mono) for three contexts — not one font stretched

**Rule**: If using a variable font, use its optical features. If not, pick fonts that genuinely fit each context rather than forcing one everywhere.

### Font Count Discipline

| Count | When | Example |
|-------|------|---------|
| 1 font | Monolithic identity | Uber (Uber Move), Tesla (CCVII) |
| 2 fonts | Display + body split | Stripe (Söhne + system), Linear (Inter + mono) |
| 3 fonts | Editorial warmth | Cursor (gothic + serif + mono), Resend (serif + sans + mono) |
| 4+ fonts | Almost never justified | — |

**Rule**: 3 fonts is the hard ceiling. If you need 4, you have a hierarchy problem, not a font problem.

---

## 2. Shadow & Depth Philosophy

Shadows are the clearest signal of a brand's design ideology. Four distinct schools:

### Chromatic Shadows
Shadows tinted with the brand's color palette. Creates warmth, dimensionality, and ownable depth.

- **Stripe**: `box-shadow: 0 13px 27px rgba(50,50,93,0.25), 0 8px 16px rgba(0,0,0,0.15)` — blue-grey tint
- **Shopify**: Green-tinted shadows on dark mode cards

**When to use**: Fintech, SaaS, anything that needs to feel "polished but warm." Requires careful color management.

### Radical Flatness
Zero shadows. Elevation communicated through whitespace, scale, and content hierarchy alone.

- **Nike**: No shadows anywhere. Photography IS the depth.
- **Tesla**: No shadows. Product rendering provides all spatial information.

**When to use**: When the content itself has strong visual presence (photography, 3D renders). Shadow-free design demands exceptional content.

### Luminance Stacking
Depth through background opacity layers rather than cast shadows. Planes differentiated by subtle brightness steps.

- **Linear**: `bg-opacity: 0.03` → `0.06` → `0.12` stacking on dark
- **Raycast**: Multi-layer `inset` shadows creating recessed panel depth

**When to use**: Dark-mode-native interfaces. Creates depth without the visual noise of drop shadows on dark backgrounds.

### Frost Borders
Border-only depth using translucent colored edges. No fill shadow, no elevation — just edge definition.

- **Resend**: `border: 1px solid rgba(59,130,246,0.15)` — icy blue tint on black
- **Vercel**: `box-shadow: 0px 0px 0px 1px` — shadow literally IS a border
- **Notion**: `border: 1px solid rgba(0,0,0,0.1)` — whisper borders

**When to use**: Minimal dark themes, crystalline aesthetics, or any context where traditional shadows feel heavy.

### Depth Decision Framework

```
Do you have strong visual content (photos/renders)?
  YES → Radical Flatness (Nike/Tesla)
  NO ↓
Is the primary mode dark?
  YES → Is it cold/technical?
    YES → Frost Borders (Resend/Vercel)
    NO  → Luminance Stacking (Linear/Raycast)
  NO ↓
Use Chromatic Shadows (Stripe/Shopify)
```

---

## 3. Color Architecture

### Single-Accent Discipline
The strongest brands limit accent color to ONE hue, used surgically.

| Brand | Accent | Usage Discipline |
|-------|--------|-----------------|
| Apple | Blue (#0071E3) | Links, primary CTAs, nothing else |
| Tesla | Blue (#3E6AE1) | One button per screen, max |
| Ferrari | Red (#DC0000) | One element per screen. Red is *earned*, not sprayed |
| Linear | Violet (#5E6AD2) | Status indicators and focus states only |
| Cursor | Orange (#F97316) | Warmth against cold dark — sparingly |

**Rule**: One accent. Used less than you think. The moment accent appears everywhere, it becomes background and loses power.

### Achromatic Foundations
Premium dark themes build on greys, not black.

- **Vercel**: Pure black + white. Zero color. Achromatic = maximum contrast for code.
- **Uber**: Black (#000000) + White (#FFFFFF). Binary with zero middle ground.
- **Linear**: Near-black (#1A1A2E) + warm greys. Achromatic but not cold.

**Rule**: Start achromatic. Add color only where it earns attention. If the grey palette feels boring, the greys are wrong — don't compensate with more color.

### Warm vs. Cold Neutral Strategies

| Strategy | Undertone | Brands | Feel |
|----------|-----------|--------|------|
| Warm neutrals | Yellow-brown (#F7F6F3) | Notion, Cursor | Approachable, human, editorial |
| Cold neutrals | Blue-grey (#F8F9FA) | Stripe, Vercel | Technical, precise, institutional |
| True neutral | Pure grey (#808080 ladder) | Uber, Tesla | Blunt, honest, no personality through color |

**Rule**: Pick ONE temperature. Mixing warm and cold neutrals creates visual dissonance that's hard to diagnose.

---

## 4. Dark Mode Patterns

Two fundamentally different approaches:

### Darkness-Native
Designed dark first. Light mode is the afterthought (or doesn't exist).

- **Linear**: Dark IS the product. All depth, contrast, and color choices assume dark.
- **Raycast**: Launcher context demands dark. Light mode would feel wrong.
- **Resend**: Black void is the brand. Not "dark mode" — just the mode.

**Traits**: Luminance stacking for depth. Lighter text weights (dark expands perceived weight). Slightly increased letter-spacing. Accent colors tuned for dark contrast ratios.

### Light-With-Dark-Option
Designed light first, dark mode added as toggle.

- **Stripe**: Light is home. Dark exists but light defines the brand.
- **Notion**: Warm white is the signature. Dark mode is functional, not identity.
- **Apple**: Light for marketing. Dark for developer contexts.

**Traits**: Standard shadow patterns that need rethinking for dark. Accent colors may need different values per mode. Border-based depth often works better than shadow-based when dark mode is an add-on.

### Dark Mode Typography Adjustments
These are not optional. They're physics.

1. **Reduce weight by ~50-100**: A 600-weight headline in light should be 500 in dark. White-on-dark text renders optically heavier.
2. **Increase letter-spacing by 0.2-0.5px**: Dark backgrounds optically compress letterforms.
3. **Reduce body font-size by 0-1px** OR increase line-height by 2-4px: Bright text on dark expands perceived size.
4. **Never use pure white (#FFFFFF) text on pure black (#000000)**: Use #E5E5E5 on #0A0A0A or similar. Pure extremes cause halation (glow bleed on LCD/OLED).

---

## 5. Layout & Spatial Tension

### Compression Within, Expansion Between
The universal pattern: elements are internally tight, externally generous.

- **Nike**: Headlines at 96px with tight line-height (0.95), then massive section gaps (200px+)
- **Vercel**: Extreme negative tracking within words, generous padding between sections
- **Apple**: Dense content blocks floating in cinematic whitespace

**Rule**: Tighten the elements. Space the sections. Never the reverse.

### Content Width Discipline

| Context | Max Width | Brands |
|---------|-----------|--------|
| Reading text | 680-720px | Notion, Stripe, Resend |
| Marketing hero | 1200-1400px | Apple, Nike, Tesla |
| Full-bleed media | 100vw | Apple (alternating), Nike |
| Dashboard/app | 1440-1600px | Linear, Raycast |

**Rule**: Text should never exceed ~72ch. Marketing can go wider. Alternating full-bleed and contained sections creates cinematic rhythm (Apple's signature).

### Section Rhythm
Premium sites alternate density and breathing room.

```
[Full-bleed hero — cinematic, sparse]
[Contained content — detailed, dense]
[Full-bleed media — visual pause]
[Contained content — features]
[Full-bleed statement — one line, massive type]
```

This is Apple's editorial structure, but Nike, Ferrari, and Tesla all use variations. The pattern: never sustain the same density for more than 2 sections.

---

## 6. Component Patterns

### Border Radius as Brand Signal

| Radius | Brands | Signal |
|--------|--------|--------|
| 0px (sharp) | Nike, Vercel | Editorial, technical, no-nonsense |
| 4-8px (subtle) | Stripe, Linear, Notion | Friendly precision |
| 12-16px (soft) | Apple, Shopify | Consumer warmth |
| 999px (pill) | Uber, Spotify | Playful, bold, distinctive |

**Rule**: Pick one radius and commit. Mixing pill buttons with sharp cards is visual noise.

### Button Hierarchy

The best brands have exactly 3 button tiers:
1. **Primary**: Solid fill, brand accent. ONE per screen.
2. **Secondary**: Ghost/outline or muted fill. Supporting actions.
3. **Tertiary**: Text-only link. Navigation, dismissals.

**Rule**: If you need a 4th button tier, redesign the page — you have too many actions competing.

### Card Patterns

| Type | Depth Method | Border | Brands |
|------|-------------|--------|--------|
| Elevated card | Chromatic shadow | None | Stripe |
| Recessed card | Inset shadow or bg-step | None | Linear, Raycast |
| Bordered card | None | 1px subtle | Notion, Vercel |
| Floating card | Large shadow + slight scale | None | Apple |
| Flat card | None | None, bg-color only | Nike, Tesla |

---

## 7. Design Rules (Do's & Don'ts)

### Universal Do's
1. **One signature element per screen** — If the typography is dramatic, shadows should be quiet. If color is bold, layout should be simple.
2. **Design the empty state** — Premium products feel premium with no content too.
3. **Treat whitespace as a material** — It's not absence. It's structure.
4. **Test with real content** — Lorem ipsum hides hierarchy failures.
5. **Use fewer elements, better** — Cut one more thing than feels comfortable.

### Universal Don'ts
1. **Don't add shadows and borders and gradients** — Pick one depth system and commit.
2. **Don't match font weight to "importance"** — Sometimes a lighter weight headline over heavier body creates stronger hierarchy (Stripe's 300).
3. **Don't default to 16px/1.5** — It's fine, but it's not a decision. Choose line-height for the specific typeface and context.
4. **Don't use color to fix layout problems** — If the hierarchy is unclear, color won't save it. Fix the spacing and size relationships first.
5. **Don't animate everything** — Animation should guide attention, not perform for its own sake.

### Ad-Specific Don'ts (for creative production)
1. **Don't scale website typography linearly to ad sizes** — A 96px Nike headline becomes 24-32px in a 300×250. The ratio changes, not just the size.
2. **Don't assume brand fonts are available** — DESIGN.md references proprietary fonts. Map to web-safe equivalents or subset.
3. **Don't preserve all design sections in a banner** — A website has scroll depth. An ad has one viewport. Choose 1-2 signature elements, not all.
4. **Don't replicate responsive behavior** — Ads have fixed dimensions. Website responsive patterns are irrelevant. Design per format.

---

## 8. Agent Prompt Integration

### How to Use These Principles in AI Prompts

When generating or critiquing design:

```
CONTEXT: Use these principles as the design quality baseline.
Do NOT generate generic design. Reference specific patterns:
- Shadow system: [chromatic / flat / luminance / frost]
- Typography: [weight signature, tracking approach, font count]
- Color: [single accent + achromatic / warm neutral / cold neutral]
- Depth: [method from §2 decision framework]
- Layout: [compression within, expansion between]

When critiquing, check:
1. Is there ONE signature element per screen?
2. Is the shadow system consistent?
3. Is accent color used surgically or sprayed?
4. Does typography have a weight signature or just "bold"?
5. Is whitespace structural or accidental?
```

### Quality Tiers for Agent Output

| Tier | Typography | Color | Depth | Layout |
|------|-----------|-------|-------|--------|
| Generic | System font, 16px/1.5, bold/regular | Primary + secondary + accent everywhere | box-shadow: 0 2px 4px rgba(0,0,0,0.1) | 12-column grid, done |
| Competent | Chosen font, considered sizes, 2-3 weights | Intentional palette, some restraint | Consistent shadow or border system | Rhythm between sections |
| Premium | Weight signature, tracking system, optical sizing | Single accent, achromatic foundation | One depth philosophy throughout | Compression/expansion tension, cinematic rhythm |

**Target**: Always premium tier. If the output reads as "competent," iterate.

---

## Appendix: Quick Reference by Design Decision

| Decision | Look At |
|----------|---------|
| "Which shadow system?" | §2 Depth Decision Framework |
| "How many fonts?" | §1 Font Count Discipline |
| "Dark mode adjustments?" | §4 Dark Mode Typography Adjustments |
| "How to use accent color?" | §3 Single-Accent Discipline |
| "Button/card patterns?" | §6 Component Patterns |
| "Is my design premium?" | §8 Quality Tiers table |
| "What's the layout rhythm?" | §5 Section Rhythm |
| "Ad vs. website translation?" | §7 Ad-Specific Don'ts |
