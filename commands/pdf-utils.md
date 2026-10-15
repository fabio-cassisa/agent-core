---
description: Create, merge, watermark, and inspect PDF files
scope: design
triggers:
  - "when the user needs to merge multiple PDF files"
  - "when creating a PDF from images or adding watermarks"
related:
  - presentation (command)
  - brand-guide (command)
---

# Command: /pdf-utils

Create and manipulate PDF files using `scripts/pdf-utils.js` from the Design Studio toolkit. Uses `pdf-lib` — no external dependencies.

## Arguments
- `$ARGUMENTS` — A subcommand (create, info, text, merge, watermark, images-to-pdf, add-image) plus relevant file paths and options.

## When to use
- when merging multiple PDFs into a single document
- when creating a PDF from a set of images (screenshots, assets, mockups)
- when adding watermarks (DRAFT, CONFIDENTIAL) to documents
- when inspecting PDF metadata or extracting text
- when assembling deliverables or documentation packages

## Instructions

1. **Parse the input**:
   - Identify the subcommand: `create`, `info`, `text`, `merge`, `watermark`, `images-to-pdf`, `add-image`
   - Extract file paths (input PDFs, images) and `--output` path
   - For `watermark`: extract `--text` value
   - For `add-image`: extract `--image`, `--page`, `--x`, `--y`, optional `--width`
   - For `create`: extract `--title`

2. **Run the script**:
   ```bash
   cd {core_root}/scripts && \
   node pdf-utils.js <command> [files...] [options]
   ```

3. **Interpret the output**:
   - **create**: Empty PDF created with title page
   - **info**: Page count, dimensions, metadata (author, title, creation date)
   - **text**: Extracted text content per page
   - **merge**: Combined PDF with total page count
   - **watermark**: Watermarked copy with text overlay
   - **images-to-pdf**: PDF with one image per page, auto-scaled
   - **add-image**: PDF with image placed at specified coordinates

4. **After the operation**:
   - Confirm output file path and page count
   - For merge: note the page order
   - For images-to-pdf: note the image-to-page mapping

## Examples
- `/pdf-utils merge report-p1.pdf report-p2.pdf --output report-full.pdf` — Combine two PDFs
- `/pdf-utils images-to-pdf screenshot1.png screenshot2.png --output deck.pdf` — Screenshots to PDF
- `/pdf-utils watermark contract.pdf --text "DRAFT" --output contract-draft.pdf` — Add watermark
- `/pdf-utils info presentation.pdf` — Check metadata and page count
- `/pdf-utils create --title "Campaign Brief" --output brief.pdf` — Create empty titled PDF
