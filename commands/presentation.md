---
description: Build slide deck PDFs from JSON or Markdown input
scope: design
triggers:
  - "when the user wants to create a presentation or slide deck"
  - "when building a pitch deck or proposal as a PDF"
related:
  - pdf-utils (command)
  - brand-guide (command)
  - design-tokens (command)
---

# Command: /presentation

Build PDF slide decks from structured input using `scripts/presentation.js` from the Design Studio toolkit. Accepts JSON or Markdown with frontmatter. Uses `pdf-lib` — no external dependencies.

## Arguments
- `$ARGUMENTS` — An input file path (JSON or Markdown) and output PDF path. Optional: dimensions, title.

## When to use
- when creating a pitch deck, proposal, or internal presentation
- when the user describes slides and wants a quick PDF output
- when converting structured content into a visual deck
- when assembling a branded presentation from text and images

## Instructions

1. **Parse the input**:
   - If the user describes slides verbally, create a temporary JSON or Markdown file first
   - Extract `--input <file>` and `--output <file.pdf>`
   - Extract optional `--width`, `--height` (in points, defaults: 960×540)
   - Extract optional `--title` for PDF metadata

2. **Prepare the input file** (if user gave verbal descriptions):

   **JSON format** — array of slide objects:
   ```json
   [
     { "title": "Welcome", "body": "Introduction text", "bgColor": "#0A1628", "textColor": "#FFFFFF", "layout": "title" },
     { "title": "Key Points", "body": "• Point one\n• Point two\n• Point three" },
     { "title": "Thank You", "layout": "centered" }
   ]
   ```

   **Markdown format** — slides separated by `---`:
   ```markdown
   ---
   title: Welcome
   bgColor: '#0A1628'
   textColor: '#FFFFFF'
   layout: title
   ---
   Introduction text goes here.

   ---
   title: Key Points
   ---
   • Point one
   • Point two
   ```

   Supported slide properties: `title`, `body`, `bgColor`, `textColor`, `image` (path), `layout` (title/centered/default).

3. **Run the script**:
   ```bash
   cd {core_root}/scripts && \
   node presentation.js build \
     --input <file> \
     --output <file.pdf> \
     [--width 960] [--height 540] \
     [--title "Deck Title"]
   ```

4. **After the build**:
   - Confirm output path, page count, and dimensions
   - Open the PDF for the user if possible
   - Suggest `/pdf-utils merge` if they want to combine with other documents

## Examples
- `/presentation build --input slides.json --output deck.pdf` — Build from JSON
- `/presentation build --input pitch.md --output pitch.pdf --title "Q2 Proposal"` — Build from Markdown
- "Create a 5-slide deck about our Q2 goals" — Agent creates the JSON, then runs the script
