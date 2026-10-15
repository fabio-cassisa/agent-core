---
description: Generate or render design assets from prompts or HTML templates
scope: design
triggers:
  - "when rendering HTML/CSS design work to images"
  - "when generating design directions from a prompt"
  - "when batch-generating image renders from templates"
related:
  - design-critique (command)
  - brand-guide (command)
---

# Command: /design-pipeline

Generate or render design assets from prompts or HTML templates.

Uses `scripts/design-pipeline.js` from the Design Studio toolkit. Chains prompt or HTML -> Playwright render -> image output (PNG/JPG) for each target size. Prompt mode uses Stitch when credentials are available; HTML mode is fully local.

## Arguments
- `$ARGUMENTS` - A prompt or HTML file path plus target sizes/output options. Accepts flexible natural language input.

## When to use
- when rendering an HTML/CSS design file to one or more image sizes
- when generating visual directions from a text prompt for exploration
- when producing social, deck, poster, app, or web mockup renders
- when batch-producing preview images across a size matrix

## Instructions

1. **Parse the input**:
   - Extract source, exactly one of:
     - `--html path/to/file.html` for local HTML/CSS rendering
     - `--prompt "..."` for AI design generation via Stitch
   - Extract sizes: `--sizes 1080x1350` or comma-separated values like `300x250,728x90`
   - Extract optional: `--scale 2` (retina), `--output ./renders`, `--prefix concept`, `--format png|jpeg`
   - If no sizes are specified, ask for the intended format instead of guessing.

2. **Run the script**:
   ```bash
   cd {core_root}/scripts && \
   node design-pipeline.js \
     --html /path/to/design.html \
     --sizes 1080x1350 \
     [--scale 2] \
     [--output ./renders]
   ```

   For prompt-based generation:
   ```bash
   cd {core_root}/scripts && \
   node design-pipeline.js \
     --prompt "Editorial poster direction with strong typography" \
     --sizes 1080x1350 \
     --output ./renders \
     --prefix direction-01
   ```

3. **Prerequisites check**:
   - Playwright must be installed: `cd {core_root}/scripts && npx playwright install chromium` if needed
   - Prompt mode requires valid Stitch credentials. Check with: `node stitch-generate.js --check-auth`
   - If Stitch is unavailable, fall back to `--html` and generate/edit the source locally.

4. **Default output path**: `{core_root}/artifacts/renders/`

5. **After rendering**:
   - List all generated images with dimensions and file sizes
   - If a manifest was generated, show the relevant summary only
   - Offer to open the output folder when useful

## Common size reference
- `1080x1350` - Social portrait
- `1080x1080` - Social square
- `1920x1080` - Presentation / video frame
- `1200x630` - Open graph / social preview
- `300x250` - Medium rectangle
- `728x90` - Leaderboard
- `160x600` - Skyscraper

## Examples
- `/design-pipeline --prompt "Swiss editorial poster for a product launch" --sizes 1080x1350 --output ./renders` - Prompt to rendered direction
- `/design-pipeline --html poster.html --sizes 1080x1350 --scale 2 --output ./hi-res` - Local HTML to retina render
- `/design-pipeline --html page.html --sizes 1200x630,1920x1080` - Multi-size preview renders
