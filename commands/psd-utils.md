---
description: Inspect, extract, and create PSD (Photoshop) files — layer trees, text, colours, metadata
scope: design
triggers:
  - "when the user provides a PSD file and wants to inspect its structure"
  - "when extracting text or colours from a Photoshop design file"
related:
  - brand-audit (command)
  - design-pipeline (command)
---

# Command: /psd-utils

Inspect and manipulate PSD files using `scripts/psd-utils.js` from the Design Studio toolkit. Uses `ag-psd` — no Photoshop installation required.

## Arguments
- `$ARGUMENTS` — A PSD file path and the desired operation (info, tree, text, colours, layers, create).

## When to use
- when receiving a PSD from a designer and needing to understand its layer structure
- when extracting text content or colour palettes from a Photoshop file
- when exporting layer metadata for handoff documentation
- when creating a blank PSD scaffold for a new project

## Instructions

1. **Parse the input**:
   - Identify the PSD file path (absolute or relative to working directory)
   - Identify the subcommand: `info`, `tree`, `text`, `colors`, `layers`, or `create`
   - For `layers`: extract `--output <dir>` and optional `--format json`
   - For `create`: extract `--width`, `--height`, `--output`

2. **Run the script**:
   ```bash
   cd {core_root}/scripts && \
   node psd-utils.js <command> <file.psd> [options]
   ```

3. **Interpret the output**:
   - **info**: Document dimensions, colour mode, bit depth, layer count
   - **tree**: Hierarchical layer view showing groups, types, visibility, blend modes
   - **text**: All text layers with font, size, colour, and content
   - **colors**: Unique colours extracted from layers (hex values)
   - **layers**: Exported metadata per layer (dimensions, position, opacity)
   - **create**: Confirmation of created PSD file

4. **After the operation**:
   - Summarise key findings (dimensions, layer count, notable text, dominant colours)
   - If the user wants to go further, suggest `/brand-audit` for colour analysis or `/design-pipeline` for asset generation

## Examples
- `/psd-utils info campaign-hero.psd` — Quick metadata overview
- `/psd-utils tree design.psd` — Full layer hierarchy
- `/psd-utils text mockup.psd` — Extract all copy from the design
- `/psd-utils colors brand-assets.psd` — Extract the colour palette
- `/psd-utils layers design.psd --output ./layers --format json` — Export layer data
- `/psd-utils create --width 1920 --height 1080 --output canvas.psd` — Create blank PSD
