#!/usr/bin/env node
/**
 * presentation.js — Slide deck builder (JSON/Markdown → PDF)
 *
 * Generates presentation PDFs from structured slide data (JSON) or
 * Markdown with slide separators (---). Supports titles, body text,
 * background colors, embedded images, and multiple layouts.
 *
 * No headless browser needed — pure pdf-lib + sharp composition.
 *
 * Part of the Design Studio toolkit.
 *
 * Usage (ESM import):
 *   import { buildDeck, parseMarkdownSlides } from './presentation.js';
 *
 *   // From slide data
 *   await buildDeck({
 *     slides: [
 *       { title: 'Welcome', body: 'Intro slide', bgColor: '#0A1628', textColor: '#FFFFFF' },
 *       { title: 'Features', body: 'Key points here', image: 'chart.png' },
 *       { title: 'Thanks', body: 'Questions?', layout: 'centered' },
 *     ],
 *     output: 'deck.pdf',
 *   });
 *
 *   // From Markdown
 *   const slides = parseMarkdownSlides('slides.md');
 *   await buildDeck({ slides, output: 'deck.pdf' });
 *
 * Usage (CLI):
 *   node presentation.js build --input slides.json --output deck.pdf
 *   node presentation.js build --input slides.md --output deck.pdf
 *   node presentation.js build --input slides.json --output deck.pdf --width 1280 --height 720
 *   node presentation.js --help
 *
 * Slide JSON format:
 *   [
 *     {
 *       "title": "Slide Title",
 *       "body": "Slide body text. Supports multiple lines.",
 *       "bgColor": "#0A1628",
 *       "textColor": "#FFFFFF",
 *       "image": "path/to/image.png",
 *       "imagePosition": "right",
 *       "layout": "default",
 *       "notes": "Speaker notes (not rendered)"
 *     }
 *   ]
 *
 * Markdown format:
 *   ---
 *   title: Slide Title
 *   bgColor: '#0A1628'
 *   ---
 *   Body text goes here.
 *
 *   ---
 *   title: Next Slide
 *   ---
 *   More body text.
 *
 * Requires: pdf-lib, sharp (via existing dependencies)
 */

import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import sharp from 'sharp';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

// Default 16:9 slide dimensions (in PDF points, 72 pts/inch)
const DEFAULT_W = 960;
const DEFAULT_H = 540;
const MARGIN = 60;

// ---------------------------------------------------------------------------
// Core deck builder
// ---------------------------------------------------------------------------

/**
 * Build a PDF presentation from slide data.
 *
 * @param {Object} opts
 * @param {Array<Object>} opts.slides - Slide objects with title, body, bgColor, textColor, image, layout
 * @param {string} opts.output - Output PDF path
 * @param {number} [opts.width=960] - Slide width in points
 * @param {number} [opts.height=540] - Slide height in points
 * @param {string} [opts.defaultBgColor='#FFFFFF'] - Default background color
 * @param {string} [opts.defaultTextColor='#000000'] - Default text color
 * @param {string} [opts.title] - Deck title (PDF metadata)
 * @param {string} [opts.basePath='.'] - Base path for resolving image references
 * @returns {Promise<{path: string, pages: number, size: number}>}
 */
export async function buildDeck(opts) {
  const {
    slides,
    output,
    width = DEFAULT_W,
    height = DEFAULT_H,
    defaultBgColor = '#FFFFFF',
    defaultTextColor = '#000000',
    title = 'Presentation',
    basePath = '.',
  } = opts;

  if (!slides || slides.length === 0) throw new Error('At least one slide is required');
  if (!output) throw new Error('Output path is required');

  const doc = await PDFDocument.create();
  doc.setTitle(title);
  doc.setProducer('Design Studio toolkit');
  doc.setCreationDate(new Date());

  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);

  for (let i = 0; i < slides.length; i++) {
    const slide = slides[i];
    const page = doc.addPage([width, height]);

    const bgColor = slide.bgColor || defaultBgColor;
    const txtColor = slide.textColor || defaultTextColor;

    // Background
    const bgRgb = hexToRgb(bgColor);
    page.drawRectangle({ x: 0, y: 0, width, height, color: rgb(...bgRgb) });

    const layout = slide.layout || 'default';
    const textRgb = hexToRgb(txtColor);
    const textColorPdf = rgb(...textRgb);

    // Slide number
    page.drawText(`${i + 1}`, {
      x: width - MARGIN, y: 20, size: 10, font: fontRegular,
      color: rgb(textRgb[0] * 0.5 + 0.5, textRgb[1] * 0.5 + 0.5, textRgb[2] * 0.5 + 0.5),
    });

    // Layout-specific rendering
    if (layout === 'centered' || layout === 'center') {
      drawCenteredSlide(page, slide, { fontBold, fontRegular, textColorPdf, width, height });
    } else if (layout === 'title') {
      drawTitleSlide(page, slide, { fontBold, fontRegular, textColorPdf, width, height });
    } else {
      await drawDefaultSlide(doc, page, slide, {
        fontBold, fontRegular, textColorPdf, width, height, basePath,
      });
    }
  }

  const bytes = await doc.save();
  const outPath = resolve(output);
  writeFileSync(outPath, bytes);

  return { path: outPath, pages: doc.getPageCount(), size: bytes.length };
}

// ---------------------------------------------------------------------------
// Slide layouts
// ---------------------------------------------------------------------------

function drawTitleSlide(page, slide, ctx) {
  const { fontBold, fontRegular, textColorPdf, width, height } = ctx;

  if (slide.title) {
    const titleSize = 44;
    const titleWidth = fontBold.widthOfTextAtSize(slide.title, titleSize);
    page.drawText(slide.title, {
      x: Math.max(MARGIN, (width - titleWidth) / 2),
      y: height / 2 + 30,
      size: titleSize,
      font: fontBold,
      color: textColorPdf,
    });
  }

  if (slide.body) {
    const bodySize = 18;
    const bodyWidth = fontRegular.widthOfTextAtSize(slide.body, bodySize);
    page.drawText(slide.body, {
      x: Math.max(MARGIN, (width - bodyWidth) / 2),
      y: height / 2 - 20,
      size: bodySize,
      font: fontRegular,
      color: textColorPdf,
      maxWidth: width - MARGIN * 2,
    });
  }
}

function drawCenteredSlide(page, slide, ctx) {
  const { fontBold, fontRegular, textColorPdf, width, height } = ctx;
  let y = height / 2 + 60;

  if (slide.title) {
    const titleSize = 32;
    const titleWidth = fontBold.widthOfTextAtSize(slide.title, titleSize);
    page.drawText(slide.title, {
      x: Math.max(MARGIN, (width - titleWidth) / 2),
      y,
      size: titleSize,
      font: fontBold,
      color: textColorPdf,
    });
    y -= 50;
  }

  if (slide.body) {
    const lines = slide.body.split('\n');
    const bodySize = 16;
    for (const line of lines) {
      const lineWidth = fontRegular.widthOfTextAtSize(line, bodySize);
      page.drawText(line, {
        x: Math.max(MARGIN, (width - lineWidth) / 2),
        y,
        size: bodySize,
        font: fontRegular,
        color: textColorPdf,
      });
      y -= bodySize * 1.6;
    }
  }
}

async function drawDefaultSlide(doc, page, slide, ctx) {
  const { fontBold, fontRegular, textColorPdf, width, height, basePath } = ctx;
  const hasImage = slide.image && existsSync(resolve(basePath, slide.image));
  const imageOnRight = (slide.imagePosition || 'right') === 'right';

  // Text area dimensions
  const textW = hasImage ? (width - MARGIN * 3) * 0.55 : width - MARGIN * 2;
  const textX = hasImage && !imageOnRight ? width - textW - MARGIN : MARGIN;
  let textY = height - MARGIN;

  // Title
  if (slide.title) {
    const titleSize = 28;
    page.drawText(slide.title, {
      x: textX, y: textY, size: titleSize, font: fontBold, color: textColorPdf,
      maxWidth: textW,
    });
    textY -= titleSize + 20;
  }

  // Divider line under title
  if (slide.title) {
    page.drawLine({
      start: { x: textX, y: textY + 10 },
      end: { x: textX + Math.min(200, textW), y: textY + 10 },
      thickness: 2,
      color: textColorPdf,
      opacity: 0.3,
    });
    textY -= 15;
  }

  // Body text
  if (slide.body) {
    const bodySize = 14;
    const lineHeight = bodySize * 1.6;
    const lines = wordWrap(slide.body, fontRegular, bodySize, textW);

    for (const line of lines) {
      if (textY < MARGIN + 30) break;
      page.drawText(line, {
        x: textX, y: textY, size: bodySize, font: fontRegular, color: textColorPdf,
      });
      textY -= lineHeight;
    }
  }

  // Image
  if (hasImage) {
    try {
      const imgPath = resolve(basePath, slide.image);
      const imgBytes = readFileSync(imgPath);
      const ext = extname(imgPath).toLowerCase();

      let embeddedImg;
      if (ext === '.png') {
        embeddedImg = await doc.embedPng(imgBytes);
      } else if (ext === '.jpg' || ext === '.jpeg') {
        embeddedImg = await doc.embedJpg(imgBytes);
      } else {
        // Convert to PNG via sharp for other formats
        const pngBuf = await sharp(imgBytes).png().toBuffer();
        embeddedImg = await doc.embedPng(pngBuf);
      }

      const imgMaxW = (width - MARGIN * 3) * 0.4;
      const imgMaxH = height - MARGIN * 2 - 40;
      const imgDims = embeddedImg.scale(1);
      const scale = Math.min(imgMaxW / imgDims.width, imgMaxH / imgDims.height, 1);
      const imgW = imgDims.width * scale;
      const imgH = imgDims.height * scale;

      const imgX = imageOnRight ? width - MARGIN - imgW : MARGIN;
      const imgY = (height - imgH) / 2;

      page.drawImage(embeddedImg, { x: imgX, y: imgY, width: imgW, height: imgH });
    } catch {
      // Image embed failed — skip silently
    }
  }
}

// ---------------------------------------------------------------------------
// Markdown parser
// ---------------------------------------------------------------------------

/**
 * Parse a Markdown file into slide objects.
 * Slides are separated by `---`. Optional YAML-like frontmatter per slide.
 *
 * Format:
 *   ---
 *   title: Slide Title
 *   bgColor: '#0A1628'
 *   ---
 *   Body text here.
 *
 * @param {string} input - File path or Markdown string
 * @returns {Array<Object>} Array of slide objects
 */
export function parseMarkdownSlides(input) {
  let content;
  if (existsSync(resolve(input))) {
    content = readFileSync(resolve(input), 'utf8');
  } else {
    content = input;
  }

  // Normalize line endings and trim
  content = content.replace(/\r\n/g, '\n').trim();

  // Strategy: split by lines of just --- (3+ dashes)
  // Group pairs: frontmatter block + body block
  const parts = content.split(/^---+$/m).map((s) => s.trim()).filter(Boolean);

  // Detect format:
  // If the content follows the pattern: frontmatter, body, frontmatter, body, ...
  // then parts alternates between key:value blocks and body text.
  const slides = [];
  let i = 0;

  while (i < parts.length) {
    const slide = {};

    // Check if current part looks like frontmatter (has key: value lines)
    if (isFrontmatter(parts[i])) {
      parseFrontmatter(parts[i], slide);
      i++;
      // Next part (if any) is the body
      if (i < parts.length && !isFrontmatter(parts[i])) {
        parseBody(parts[i], slide);
        i++;
      }
    } else {
      // It's a body-only slide
      parseBody(parts[i], slide);
      i++;
    }

    // Only add if the slide has some content
    if (slide.title || slide.body) {
      slides.push(slide);
    }
  }

  return slides;
}

function isFrontmatter(text) {
  const lines = text.split('\n');
  // If majority of non-empty lines match key: value pattern, it's frontmatter
  const nonEmpty = lines.filter((l) => l.trim());
  if (nonEmpty.length === 0) return false;
  const kvCount = nonEmpty.filter((l) => /^\w[\w-]*:\s*.+$/.test(l)).length;
  return kvCount / nonEmpty.length >= 0.5;
}

function parseFrontmatter(text, slide) {
  for (const line of text.split('\n')) {
    const match = line.match(/^([\w-]+):\s*['"]?(.+?)['"]?$/);
    if (match) {
      const key = match[1].replace(/-([a-z])/g, (_, c) => c.toUpperCase()); // kebab → camelCase
      slide[key] = match[2];
    }
  }
}

function parseBody(text, slide) {
  let body = text.trim();

  // If body starts with a markdown heading and no title set, use it
  if (!slide.title && body.startsWith('#')) {
    const match = body.match(/^#+\s+(.+)/);
    if (match) {
      slide.title = match[1];
      body = body.replace(/^#+\s+.+\n*/, '').trim();
    }
  }

  if (body) {
    slide.body = body;
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function hexToRgb(hex) {
  try {
    const h = hex.replace('#', '');
    return [
      parseInt(h.substring(0, 2), 16) / 255,
      parseInt(h.substring(2, 4), 16) / 255,
      parseInt(h.substring(4, 6), 16) / 255,
    ];
  } catch {
    return [0, 0, 0];
  }
}

function wordWrap(text, font, fontSize, maxWidth) {
  const lines = [];
  const paragraphs = text.split('\n');

  for (const para of paragraphs) {
    if (!para.trim()) {
      lines.push('');
      continue;
    }

    const words = para.split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const testWidth = font.widthOfTextAtSize(testLine, fontSize);

      if (testWidth > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);
  }

  return lines;
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);

if (isMain) {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command || command === '--help' || command === '-h') {
    console.log(`
presentation.js — Slide deck builder (JSON/Markdown -> PDF)

Commands:
  build    Build a PDF deck from JSON or Markdown input

Options:
  --input <file>     Input file: JSON array of slides or Markdown with --- separators
  --output <file>    Output PDF path (required)
  --width <pts>      Slide width in points (default: 960, ~13.3in at 72dpi)
  --height <pts>     Slide height in points (default: 540, ~7.5in at 72dpi)
  --title <text>     Deck title (PDF metadata)
  --help, -h         Show this help

Slide JSON format:
  [
    { "title": "Welcome", "body": "Intro text", "bgColor": "#0A1628", "textColor": "#FFF" },
    { "title": "Features", "body": "Body text", "image": "chart.png" },
    { "title": "End", "layout": "centered" }
  ]

Markdown format (slides separated by ---):
  ---
  title: Welcome
  bgColor: '#0A1628'
  textColor: '#FFFFFF'
  layout: title
  ---
  Body text for this slide.

  ---
  title: Next Slide
  ---
  More content here.

Layouts: default, centered, title

Examples:
  node presentation.js build --input slides.json --output deck.pdf
  node presentation.js build --input slides.md --output deck.pdf
  node presentation.js build --input slides.json --output deck.pdf --width 1280 --height 720
`.trim());
    process.exit(0);
  }

  const getArg = (name) => {
    const idx = args.indexOf(name);
    return idx !== -1 && idx + 1 < args.length ? args[idx + 1] : null;
  };

  if (command !== 'build') {
    console.error(`Unknown command: ${command}. Use --help for usage.`);
    process.exit(1);
  }

  const input = getArg('--input');
  const output = getArg('--output');
  const width = parseInt(getArg('--width') || DEFAULT_W, 10);
  const height = parseInt(getArg('--height') || DEFAULT_H, 10);
  const deckTitle = getArg('--title') || 'Presentation';

  if (!input) {
    console.error('Error: --input is required');
    process.exit(1);
  }
  if (!output) {
    console.error('Error: --output is required');
    process.exit(1);
  }

  try {
    const inputPath = resolve(input);
    const ext = extname(inputPath).toLowerCase();
    let slides;

    if (ext === '.json') {
      slides = JSON.parse(readFileSync(inputPath, 'utf8'));
    } else if (ext === '.md' || ext === '.markdown') {
      slides = parseMarkdownSlides(inputPath);
    } else {
      console.error('Error: Input must be .json or .md/.markdown');
      process.exit(1);
    }

    const result = await buildDeck({
      slides,
      output,
      width,
      height,
      title: deckTitle,
      basePath: resolve(inputPath, '..'),
    });

    console.log(`Deck built: ${result.path}`);
    console.log(`  Slides: ${result.pages} | Size: ${(result.size / 1024).toFixed(1)} KB`);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
