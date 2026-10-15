#!/usr/bin/env node
/**
 * brand-guide.js — Brand guideline PDF generator
 *
 * Takes brand colors (and optional font names) and produces a multi-page
 * PDF brand reference document: color swatches, contrast matrix,
 * design token shades, typography samples, and usage recommendations.
 *
 * Composes brand-audit (color analysis) + pdf-utils (PDF generation) +
 * color-utils (color science). No new deps required.
 *
 * Part of the Design Studio toolkit.
 *
 * Usage (ESM import):
 *   import { generateGuide } from './brand-guide.js';
 *
 *   await generateGuide({
 *     colors: { primary: '#00C2B7', secondary: '#0A1628', accent: '#FF6B35' },
 *     fonts: { heading: 'Montserrat', body: 'Inter' },
 *     output: 'brand-guide.pdf',
 *   });
 *
 * Usage (CLI):
 *   node brand-guide.js --primary '#00C2B7' --secondary '#0A1628' --accent '#FF6B35' --output brand-guide.pdf
 *   node brand-guide.js --input brand-colors.json --output brand-guide.pdf
 *   node brand-guide.js --primary '#00C2B7' --secondary '#0A1628' --heading-font Montserrat --body-font Inter --output guide.pdf
 *   node brand-guide.js --help
 *
 * Requires: pdf-lib, chroma-js (via existing dependencies)
 */

import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditBrand } from './brand-audit.js';
import {
  toHex, toRgb, toHsl, contrast, wcag, textColor,
  palette, scale as colorScale, toCssVars, generateTokens,
} from './color-utils.js';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const A4_W = 595.28;
const A4_H = 841.89;
const MARGIN = 50;
const CONTENT_W = A4_W - MARGIN * 2;

// ---------------------------------------------------------------------------
// Core guide generator
// ---------------------------------------------------------------------------

/**
 * Generate a brand guideline PDF.
 *
 * @param {Object} opts
 * @param {Object<string, string>} opts.colors - Named brand colors { primary: '#HEX', ... }
 * @param {Object} [opts.fonts] - Font names { heading: 'Montserrat', body: 'Inter' }
 * @param {string} [opts.brandName] - Brand name for title page
 * @param {string} opts.output - Output PDF path
 * @returns {Promise<{path: string, pages: number, size: number}>}
 */
export async function generateGuide(opts) {
  const { colors, fonts = {}, brandName = 'Brand', output } = opts;

  if (!colors || Object.keys(colors).length < 1) {
    throw new Error('At least one brand color is required');
  }
  if (!output) {
    throw new Error('Output path is required');
  }

  // Run brand audit for data
  const audit = auditBrand(colors);

  // Create PDF
  const doc = await PDFDocument.create();
  doc.setTitle(`${brandName} Brand Guidelines`);
  doc.setSubject('Brand color reference and design tokens');
  doc.setProducer('Design Studio toolkit');
  doc.setCreationDate(new Date());

  // Embed standard fonts
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontMono = await doc.embedFont(StandardFonts.Courier);

  const ctx = { doc, fontBold, fontRegular, fontMono, colors, audit, fonts, brandName };

  // Page 1: Cover
  drawCoverPage(ctx);

  // Page 2: Color Overview
  drawColorOverviewPage(ctx);

  // Page 3: Color Shades & Tokens
  drawShadesPage(ctx);

  // Page 4: Contrast Matrix
  drawContrastMatrixPage(ctx);

  // Page 5: Typography (if fonts specified)
  if (fonts.heading || fonts.body) {
    drawTypographyPage(ctx);
  }

  // Page 6: Usage & Recommendations
  drawRecommendationsPage(ctx);

  // Save
  const bytes = await doc.save();
  const outPath = resolve(output);
  writeFileSync(outPath, bytes);

  return {
    path: outPath,
    pages: doc.getPageCount(),
    size: bytes.length,
  };
}

// ---------------------------------------------------------------------------
// Page renderers
// ---------------------------------------------------------------------------

function drawCoverPage(ctx) {
  const { doc, fontBold, fontRegular, colors, brandName } = ctx;
  const page = doc.addPage([A4_W, A4_H]);

  // Background using primary color
  const primaryHex = Object.values(colors)[0];
  const primaryRgb = hexToRgbNorm(primaryHex);
  page.drawRectangle({ x: 0, y: 0, width: A4_W, height: A4_H, color: rgb(...primaryRgb) });

  // Text color for readability
  const txtColor = textColor(primaryHex) === '#ffffff' ? rgb(1, 1, 1) : rgb(0, 0, 0);

  // Title
  page.drawText(brandName.toUpperCase(), {
    x: MARGIN, y: A4_H - 200, size: 48, font: fontBold, color: txtColor,
  });

  page.drawText('Brand Guidelines', {
    x: MARGIN, y: A4_H - 260, size: 24, font: fontRegular, color: txtColor,
  });

  // Color swatches strip at bottom
  const names = Object.keys(colors);
  const swatchW = CONTENT_W / names.length;
  const swatchH = 60;
  const swatchY = 80;

  for (let i = 0; i < names.length; i++) {
    const hex = toHex(colors[names[i]]);
    const c = hexToRgbNorm(hex);
    page.drawRectangle({
      x: MARGIN + i * swatchW, y: swatchY, width: swatchW - 4, height: swatchH,
      color: rgb(...c),
    });
    // Label
    const labelColor = textColor(hex) === '#ffffff' ? rgb(1, 1, 1) : rgb(0, 0, 0);
    page.drawText(names[i], {
      x: MARGIN + i * swatchW + 6, y: swatchY + swatchH - 16, size: 8, font: fontBold, color: labelColor,
    });
    page.drawText(hex, {
      x: MARGIN + i * swatchW + 6, y: swatchY + 8, size: 7, font: fontRegular, color: labelColor,
    });
  }

  // Date
  page.drawText(`Generated: ${new Date().toISOString().split('T')[0]}`, {
    x: MARGIN, y: 40, size: 8, font: fontRegular, color: txtColor,
  });
}

function drawColorOverviewPage(ctx) {
  const { doc, fontBold, fontRegular, fontMono, colors, audit } = ctx;
  const page = doc.addPage([A4_W, A4_H]);
  let y = A4_H - MARGIN;

  // Title
  page.drawText('Color Palette', { x: MARGIN, y, size: 28, font: fontBold, color: rgb(0, 0, 0) });
  y -= 40;

  // Each color: big swatch + info (audit.colors has the structured data)
  for (const [name, info] of Object.entries(audit.colors)) {
    if (y < 150) break;

    const hex = info.hex;
    const c = hexToRgbNorm(hex);
    const swatchSize = 70;

    // Swatch
    page.drawRectangle({
      x: MARGIN, y: y - swatchSize, width: swatchSize, height: swatchSize,
      color: rgb(...c), borderColor: rgb(0.8, 0.8, 0.8), borderWidth: 0.5,
    });

    // Info text
    const textX = MARGIN + swatchSize + 15;
    page.drawText(name.charAt(0).toUpperCase() + name.slice(1), {
      x: textX, y: y - 16, size: 16, font: fontBold, color: rgb(0, 0, 0),
    });
    page.drawText(`HEX: ${hex}`, {
      x: textX, y: y - 34, size: 10, font: fontMono, color: rgb(0.3, 0.3, 0.3),
    });
    page.drawText(`RGB: ${info.rgb.r}, ${info.rgb.g}, ${info.rgb.b}`, {
      x: textX, y: y - 48, size: 10, font: fontMono, color: rgb(0.3, 0.3, 0.3),
    });
    page.drawText(`HSL: ${Math.round(info.hsl.h)}°, ${info.hsl.s}%, ${info.hsl.l}%`, {
      x: textX, y: y - 62, size: 10, font: fontMono, color: rgb(0.3, 0.3, 0.3),
    });

    // Recommended text color
    const recText = info.bestTextColor === '#ffffff' ? 'White text' : 'Dark text';
    page.drawText(`Best text: ${recText} (${info.bestTextColor})`, {
      x: textX + 200, y: y - 34, size: 9, font: fontRegular, color: rgb(0.4, 0.4, 0.4),
    });

    y -= swatchSize + 20;
  }
}

function drawShadesPage(ctx) {
  const { doc, fontBold, fontRegular, fontMono, audit } = ctx;
  const page = doc.addPage([A4_W, A4_H]);
  let y = A4_H - MARGIN;

  page.drawText('Color Shades & Tokens', { x: MARGIN, y, size: 28, font: fontBold, color: rgb(0, 0, 0) });
  y -= 15;

  page.drawText('Design tokens generated from each brand color (50-900 scale)', {
    x: MARGIN, y, size: 10, font: fontRegular, color: rgb(0.4, 0.4, 0.4),
  });
  y -= 30;

  // For each color, show the shade ramp
  // Token structure: { primary: { base, shades: { 50: hex, ... }, textColor } }
  const shadeKeys = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'];

  for (const [name, tokenSet] of Object.entries(audit.tokens)) {
    if (y < 100) break;

    page.drawText(name.charAt(0).toUpperCase() + name.slice(1), {
      x: MARGIN, y, size: 14, font: fontBold, color: rgb(0, 0, 0),
    });
    y -= 22;

    const shades = tokenSet.shades || tokenSet;
    const swatchW = CONTENT_W / shadeKeys.length;
    const swatchH = 30;

    for (let i = 0; i < shadeKeys.length; i++) {
      const shade = shadeKeys[i];
      const hex = shades[shade];
      if (!hex) continue;

      const c = hexToRgbNorm(hex);
      const x = MARGIN + i * swatchW;

      page.drawRectangle({
        x, y: y - swatchH, width: swatchW - 2, height: swatchH, color: rgb(...c),
      });

      // Shade label
      const labelColor = textColor(hex) === '#ffffff' ? rgb(1, 1, 1) : rgb(0, 0, 0);
      page.drawText(shade, {
        x: x + 3, y: y - 12, size: 7, font: fontBold, color: labelColor,
      });
      page.drawText(hex, {
        x: x + 3, y: y - swatchH + 4, size: 5.5, font: fontMono, color: labelColor,
      });
    }

    y -= swatchH + 20;
  }
}

function drawContrastMatrixPage(ctx) {
  const { doc, fontBold, fontRegular, fontMono, audit } = ctx;
  const page = doc.addPage([A4_W, A4_H]);
  let y = A4_H - MARGIN;

  page.drawText('Contrast Matrix', { x: MARGIN, y, size: 28, font: fontBold, color: rgb(0, 0, 0) });
  y -= 15;

  page.drawText('WCAG 2.1 contrast ratios between all brand color pairs', {
    x: MARGIN, y, size: 10, font: fontRegular, color: rgb(0.4, 0.4, 0.4),
  });
  y -= 30;

  // audit.wcag is { colorA: { colorB: { ratio, aa, aaa, aaLarge, aaaLarge, level } } }
  // audit.colors has { colorA: { hex, ... } }
  const names = Object.keys(audit.colors);
  const cellSize = Math.min(60, CONTENT_W / (names.length + 1));

  // Header row
  const headerX = MARGIN + cellSize;
  for (let i = 0; i < names.length; i++) {
    page.drawText(names[i].substring(0, 8), {
      x: headerX + i * cellSize + 4, y, size: 7, font: fontBold, color: rgb(0, 0, 0),
    });
  }
  y -= 18;

  // Matrix rows
  for (let i = 0; i < names.length; i++) {
    // Row label
    page.drawText(names[i].substring(0, 8), {
      x: MARGIN, y: y - 4, size: 7, font: fontBold, color: rgb(0, 0, 0),
    });

    for (let j = 0; j < names.length; j++) {
      const x = headerX + j * cellSize;
      const cellY = y - cellSize + 14;

      if (i === j) {
        // Diagonal — draw swatch of the color itself
        const hex = audit.colors[names[i]].hex;
        const c = hexToRgbNorm(hex);
        page.drawRectangle({
          x, y: cellY, width: cellSize - 2, height: cellSize - 2, color: rgb(...c),
        });
      } else {
        // Look up WCAG data from the nested object
        const wcagData = audit.wcag[names[i]]?.[names[j]];

        if (wcagData) {
          // Background: green if AA pass, yellow if large-only, red if fail
          const bgColor = wcagData.aa
            ? rgb(0.85, 0.95, 0.85)
            : wcagData.aaLarge
              ? rgb(1, 0.95, 0.8)
              : rgb(1, 0.88, 0.88);

          page.drawRectangle({
            x, y: cellY, width: cellSize - 2, height: cellSize - 2, color: bgColor,
          });

          // Ratio text
          page.drawText(`${wcagData.ratio}:1`, {
            x: x + 4, y: cellY + cellSize / 2 - 4, size: 8, font: fontMono, color: rgb(0, 0, 0),
          });

          // Grade
          const grade = wcagData.level || (wcagData.aaa ? 'AAA' : wcagData.aa ? 'AA' : wcagData.aaLarge ? 'AA+' : 'FAIL');
          page.drawText(grade, {
            x: x + 4, y: cellY + 4, size: 7, font: fontBold,
            color: wcagData.aa ? rgb(0, 0.5, 0) : wcagData.aaLarge ? rgb(0.6, 0.4, 0) : rgb(0.8, 0, 0),
          });
        }
      }
    }

    y -= cellSize;
    if (y < 100) break;
  }

  // Legend
  y -= 20;
  if (y > 60) {
    page.drawText('Legend:', { x: MARGIN, y, size: 9, font: fontBold, color: rgb(0, 0, 0) });
    y -= 14;
    const legendItems = [
      { label: 'AAA -- Ratio >= 7:1 (enhanced)', color: rgb(0, 0.5, 0) },
      { label: 'AA -- Ratio >= 4.5:1 (normal text)', color: rgb(0, 0.4, 0) },
      { label: 'AA+ -- Ratio >= 3:1 (large text only)', color: rgb(0.6, 0.4, 0) },
      { label: 'FAIL -- Below minimum', color: rgb(0.8, 0, 0) },
    ];
    for (const item of legendItems) {
      page.drawText(item.label, { x: MARGIN + 10, y, size: 8, font: fontRegular, color: item.color });
      y -= 12;
    }
  }
}

function drawTypographyPage(ctx) {
  const { doc, fontBold, fontRegular, fonts } = ctx;
  const page = doc.addPage([A4_W, A4_H]);
  let y = A4_H - MARGIN;

  page.drawText('Typography', { x: MARGIN, y, size: 28, font: fontBold, color: rgb(0, 0, 0) });
  y -= 15;

  page.drawText('Specified typefaces and recommended usage (PDF uses Helvetica for rendering)', {
    x: MARGIN, y, size: 10, font: fontRegular, color: rgb(0.4, 0.4, 0.4),
  });
  y -= 40;

  // Note: pdf-lib only supports standard 14 fonts without fontkit,
  // so we render with Helvetica but document the specified font names.

  if (fonts.heading) {
    page.drawText('Heading Typeface', { x: MARGIN, y, size: 14, font: fontBold, color: rgb(0, 0, 0) });
    y -= 22;
    page.drawText(fonts.heading, { x: MARGIN, y, size: 24, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
    y -= 30;

    // Size scale
    const sizes = [
      { name: 'H1', size: 36 },
      { name: 'H2', size: 28 },
      { name: 'H3', size: 22 },
      { name: 'H4', size: 18 },
    ];
    for (const s of sizes) {
      const displaySize = Math.min(s.size, 24); // Cap for PDF rendering
      page.drawText(`${s.name} — ${fonts.heading} ${s.size}px`, {
        x: MARGIN + 10, y, size: displaySize, font: fontBold, color: rgb(0.1, 0.1, 0.1),
      });
      y -= displaySize + 12;
    }
    y -= 20;
  }

  if (fonts.body) {
    page.drawText('Body Typeface', { x: MARGIN, y, size: 14, font: fontBold, color: rgb(0, 0, 0) });
    y -= 22;
    page.drawText(fonts.body, { x: MARGIN, y, size: 20, font: fontRegular, color: rgb(0.2, 0.2, 0.2) });
    y -= 30;

    page.drawText(
      'The quick brown fox jumps over the lazy dog. ' +
      'ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789',
      { x: MARGIN + 10, y, size: 11, font: fontRegular, color: rgb(0.2, 0.2, 0.2), maxWidth: CONTENT_W - 10 }
    );
    y -= 40;

    // Recommended sizes
    const bodySizes = [
      { name: 'Body Large', size: 18 },
      { name: 'Body', size: 16 },
      { name: 'Body Small', size: 14 },
      { name: 'Caption', size: 12 },
    ];
    for (const s of bodySizes) {
      page.drawText(`${s.name} — ${fonts.body} ${s.size}px`, {
        x: MARGIN + 10, y, size: Math.min(s.size, 16), font: fontRegular, color: rgb(0.2, 0.2, 0.2),
      });
      y -= s.size + 8;
    }
  }
}

function drawRecommendationsPage(ctx) {
  const { doc, fontBold, fontRegular, fontMono, audit, colors } = ctx;
  const page = doc.addPage([A4_W, A4_H]);
  let y = A4_H - MARGIN;

  page.drawText('Usage & Recommendations', { x: MARGIN, y, size: 28, font: fontBold, color: rgb(0, 0, 0) });
  y -= 40;

  // Recommendations from audit
  if (audit.recommendations && audit.recommendations.length > 0) {
    for (const rec of audit.recommendations) {
      if (y < 100) break;
      const icon = rec.type === 'issue' ? '!' : rec.type === 'suggestion' ? '?' : '•';
      page.drawText(`${icon}  ${rec.message}`, {
        x: MARGIN, y, size: 10, font: fontRegular, color: rgb(0.2, 0.2, 0.2), maxWidth: CONTENT_W,
      });
      y -= 30;
    }
  } else {
    page.drawText('All brand colors pass recommended contrast checks.', {
      x: MARGIN, y, size: 11, font: fontRegular, color: rgb(0, 0.5, 0),
    });
    y -= 25;
  }

  y -= 20;

  // CSS Custom Properties
  page.drawText('CSS Custom Properties', { x: MARGIN, y, size: 16, font: fontBold, color: rgb(0, 0, 0) });
  y -= 25;

  const cssLines = (audit.cssVars || '').split('\n').filter(Boolean).slice(0, 20);
  for (const line of cssLines) {
    if (y < 60) break;
    page.drawText(line.trim(), {
      x: MARGIN + 10, y, size: 7.5, font: fontMono, color: rgb(0.3, 0.3, 0.3),
    });
    y -= 11;
  }

  // Footer
  page.drawText('Generated by Design Studio toolkit', {
    x: MARGIN, y: 30, size: 7, font: fontRegular, color: rgb(0.6, 0.6, 0.6),
  });
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Convert hex color to [r, g, b] normalized (0-1) for pdf-lib.
 * @param {string} hex
 * @returns {[number, number, number]}
 */
function hexToRgbNorm(hex) {
  const { r, g, b } = toRgb(hex);
  return [r / 255, g / 255, b / 255];
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);

if (isMain) {
  const args = process.argv.slice(2);

  if (args.includes('--help') || args.includes('-h') || args.length === 0) {
    console.log(`
brand-guide.js — Brand guideline PDF generator

Options:
  --primary <hex>       Primary brand color
  --secondary <hex>     Secondary brand color
  --accent <hex>        Accent color
  --<name> <hex>        Any named color (e.g., --cta '#FF6B35')
  --input <file>        JSON file with color definitions
  --brand <name>        Brand name for title page (default: 'Brand')
  --heading-font <name> Heading typeface name
  --body-font <name>    Body typeface name
  --output <file>       Output PDF path (required)
  --help, -h            Show this help

Examples:
  node brand-guide.js --primary '#00C2B7' --secondary '#0A1628' --output guide.pdf
  node brand-guide.js --input brand.json --brand "Acme Corp" --output acme-guide.pdf
  node brand-guide.js --primary '#00C2B7' --secondary '#0A1628' --heading-font Montserrat --body-font Inter --output guide.pdf

Input JSON format:
  { "colors": { "primary": "#00C2B7", "secondary": "#0A1628" }, "fonts": { "heading": "Montserrat" } }
`.trim());
    process.exit(0);
  }

  // Parse args
  const getArg = (name) => {
    const idx = args.indexOf(name);
    return idx !== -1 && idx + 1 < args.length ? args[idx + 1] : null;
  };

  try {
    let colors = {};
    let fonts = {};
    let brandName = 'Brand';
    const output = getArg('--output');
    const input = getArg('--input');

    if (!output) {
      console.error('Error: --output is required');
      process.exit(1);
    }

    if (input) {
      const raw = JSON.parse(readFileSync(resolve(input), 'utf8'));
      colors = raw.colors || raw;
      fonts = raw.fonts || {};
      brandName = raw.brand || raw.brandName || 'Brand';
    }

    // Parse CLI color args
    const meta = new Set(['input', 'output', 'brand', 'heading-font', 'body-font', 'help']);
    for (let i = 0; i < args.length; i++) {
      if (args[i].startsWith('--') && i + 1 < args.length) {
        const key = args[i].slice(2);
        if (!meta.has(key) && !key.endsWith('-font')) {
          colors[key] = args[i + 1];
          i++;
        }
      }
    }

    // CLI overrides
    if (getArg('--brand')) brandName = getArg('--brand');
    if (getArg('--heading-font')) fonts.heading = getArg('--heading-font');
    if (getArg('--body-font')) fonts.body = getArg('--body-font');

    if (Object.keys(colors).length < 1) {
      console.error('Error: provide at least one color (--primary, --secondary, etc.) or --input file');
      process.exit(1);
    }

    const result = await generateGuide({ colors, fonts, brandName, output });
    console.log(`✓ Brand guide generated: ${result.path}`);
    console.log(`  Pages: ${result.pages} | Size: ${(result.size / 1024).toFixed(1)} KB`);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
