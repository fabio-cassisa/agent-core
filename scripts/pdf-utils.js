#!/usr/bin/env node
/**
 * pdf-utils.js — PDF create/modify/merge via pdf-lib + pdfjs-dist
 *
 * Programmatic PDF generation for proof sheets, brand guides,
 * presentation decks, and report output. Reads existing PDFs
 * for text extraction, page manipulation, and watermarking.
 *
 * Part of the Design Studio toolkit.
 *
 * Usage (ESM import):
 *   import { createPdf, addPage, embedImage, extractText, merge, watermark, pdfInfo } from './pdf-utils.js';
 *
 *   // Create a simple PDF with text and images
 *   const doc = await createPdf({ title: 'Brand Guide', author: 'Design Studio' });
 *   addPage(doc, { text: 'Welcome', fontSize: 36 });
 *   await embedImage(doc, doc.getPages()[0], 'hero.png', { x: 50, y: 400, width: 300 });
 *   const bytes = await doc.save();
 *
 *   // Merge multiple PDFs
 *   const merged = await merge(['cover.pdf', 'content.pdf', 'back.pdf']);
 *
 *   // Extract text from a PDF
 *   const texts = await extractText('report.pdf');
 *
 * Usage (CLI):
 *   node pdf-utils.js create --title "Brand Guide" --output guide.pdf
 *   node pdf-utils.js info report.pdf
 *   node pdf-utils.js text report.pdf
 *   node pdf-utils.js merge file1.pdf file2.pdf --output combined.pdf
 *   node pdf-utils.js watermark input.pdf --text "DRAFT" --output watermarked.pdf
 *   node pdf-utils.js images-to-pdf img1.png img2.jpg --output gallery.pdf [--title "Gallery"]
 *   node pdf-utils.js add-image base.pdf --image logo.png --page 1 --x 50 --y 700 --width 100 --output stamped.pdf
 *
 * Requires: pdf-lib (npm install pdf-lib)
 * Optional: @pdf-lib/fontkit (custom fonts), pdfjs-dist (text extraction)
 */

import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

// ---------------------------------------------------------------------------
// PDF Creation
// ---------------------------------------------------------------------------

/**
 * Create a new PDF document.
 *
 * @param {Object} [opts]
 * @param {string} [opts.title]
 * @param {string} [opts.author]
 * @param {string} [opts.subject]
 * @param {[number, number]} [opts.pageSize=[595.28, 841.89]] - Default A4
 * @returns {Promise<import('pdf-lib').PDFDocument>}
 */
export async function createPdf(opts = {}) {
  const doc = await PDFDocument.create();
  if (opts.title) doc.setTitle(opts.title);
  if (opts.author) doc.setAuthor(opts.author);
  if (opts.subject) doc.setSubject(opts.subject);
  doc.setCreationDate(new Date());
  doc.setProducer('Design Studio toolkit');
  return doc;
}

/**
 * Add a page with optional text content.
 *
 * @param {import('pdf-lib').PDFDocument} doc
 * @param {Object} [opts]
 * @param {string} [opts.text] - Text to write
 * @param {number} [opts.fontSize=16]
 * @param {string} [opts.font='Helvetica'] - Standard font name
 * @param {[number, number, number]} [opts.color=[0, 0, 0]] - RGB 0-1
 * @param {number} [opts.x=50]
 * @param {number} [opts.y] - Default: page height - 50
 * @param {[number, number]} [opts.size] - Page size [width, height]
 * @returns {import('pdf-lib').PDFPage}
 */
export async function addPage(doc, opts = {}) {
  const pageSize = opts.size || [595.28, 841.89]; // A4
  const page = doc.addPage(pageSize);

  if (opts.text) {
    const fontName = mapFontName(opts.font || 'Helvetica');
    const font = await doc.embedFont(fontName);
    const fontSize = opts.fontSize || 16;
    const [r, g, b] = opts.color || [0, 0, 0];
    const x = opts.x ?? 50;
    const y = opts.y ?? (page.getHeight() - 50);

    // Word-wrap text to fit page width
    const maxWidth = page.getWidth() - x - 50;
    const lines = wrapText(opts.text, font, fontSize, maxWidth);
    const lineHeight = fontSize * 1.4;

    let currentY = y;
    for (const line of lines) {
      if (currentY < 50) break; // Don't write below bottom margin
      page.drawText(line, {
        x,
        y: currentY,
        size: fontSize,
        font,
        color: rgb(r, g, b),
      });
      currentY -= lineHeight;
    }
  }

  return page;
}

/**
 * Embed and draw an image (PNG or JPEG) on a page.
 *
 * @param {import('pdf-lib').PDFDocument} doc
 * @param {import('pdf-lib').PDFPage} page
 * @param {string|Buffer} input - File path or Buffer
 * @param {Object} [opts]
 * @param {number} [opts.x=0]
 * @param {number} [opts.y=0]
 * @param {number} [opts.width] - Scale to width (preserves aspect)
 * @param {number} [opts.height] - Scale to height (preserves aspect)
 * @param {number} [opts.opacity=1]
 * @returns {Promise<{width: number, height: number}>}
 */
export async function embedImage(doc, page, input, opts = {}) {
  const imageBytes = typeof input === 'string' ? readFileSync(resolve(input)) : input;
  const ext = typeof input === 'string' ? extname(input).toLowerCase() : detectImageFormat(imageBytes);

  let image;
  if (ext === '.png') {
    image = await doc.embedPng(imageBytes);
  } else if (ext === '.jpg' || ext === '.jpeg') {
    image = await doc.embedJpg(imageBytes);
  } else {
    throw new Error(`Unsupported image format: ${ext}. Use PNG or JPEG.`);
  }

  let drawWidth = opts.width || image.width;
  let drawHeight = opts.height || image.height;

  // Preserve aspect ratio if only one dimension given
  if (opts.width && !opts.height) {
    drawHeight = (image.height / image.width) * opts.width;
  } else if (opts.height && !opts.width) {
    drawWidth = (image.width / image.height) * opts.height;
  }

  page.drawImage(image, {
    x: opts.x ?? 0,
    y: opts.y ?? 0,
    width: drawWidth,
    height: drawHeight,
    opacity: opts.opacity ?? 1,
  });

  return { width: drawWidth, height: drawHeight };
}

// ---------------------------------------------------------------------------
// PDF Info
// ---------------------------------------------------------------------------

/**
 * Get PDF metadata and page info.
 *
 * @param {string|Buffer} input - File path or Buffer
 * @returns {Promise<Object>}
 */
export async function pdfInfo(input) {
  const bytes = typeof input === 'string' ? readFileSync(resolve(input)) : input;
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });

  const pages = doc.getPages().map((page, i) => ({
    index: i + 1,
    width: Math.round(page.getWidth() * 100) / 100,
    height: Math.round(page.getHeight() * 100) / 100,
    rotation: page.getRotation()?.angle || 0,
  }));

  return {
    title: doc.getTitle() || null,
    author: doc.getAuthor() || null,
    subject: doc.getSubject() || null,
    producer: doc.getProducer() || null,
    creator: doc.getCreator() || null,
    creationDate: doc.getCreationDate()?.toISOString() || null,
    modificationDate: doc.getModificationDate()?.toISOString() || null,
    pageCount: doc.getPageCount(),
    pages,
  };
}

// ---------------------------------------------------------------------------
// Text Extraction (requires pdfjs-dist)
// ---------------------------------------------------------------------------

/**
 * Extract text from all pages of a PDF.
 *
 * @param {string|Buffer} input - File path or Buffer
 * @returns {Promise<Array<{page: number, text: string}>>}
 */
export async function extractText(input) {
  let getDocument, standardFontDataUrl;
  try {
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    getDocument = pdfjs.getDocument;
    // Resolve the standard font data path from the pdfjs-dist package
    try {
      const pdfjsPath = await import.meta.resolve?.('pdfjs-dist/legacy/build/pdf.mjs');
      if (pdfjsPath) {
        const pkgDir = new URL('../../', pdfjsPath).pathname;
        standardFontDataUrl = `file://${pkgDir}standard_fonts/`;
      }
    } catch { /* fallback: no standardFontDataUrl, text extraction still works */ }
  } catch {
    throw new Error(
      'Text extraction requires pdfjs-dist. Install with: npm install pdfjs-dist'
    );
  }

  const data = typeof input === 'string' ? readFileSync(resolve(input)) : input;
  const doc = await getDocument({
    data: new Uint8Array(data),
    standardFontDataUrl: standardFontDataUrl || undefined,
    useSystemFonts: true,
  }).promise;
  const results = [];

  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .map(item => item.str)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    results.push({ page: i, text });
  }

  return results;
}

// ---------------------------------------------------------------------------
// Merge
// ---------------------------------------------------------------------------

/**
 * Merge multiple PDFs into one.
 *
 * @param {Array<string|Buffer>} inputs - File paths or Buffers
 * @param {Object} [opts]
 * @param {string} [opts.output] - Output file path
 * @param {string} [opts.title]
 * @returns {Promise<Buffer|{path: string, size: number, pageCount: number}>}
 */
export async function merge(inputs, opts = {}) {
  const merged = await PDFDocument.create();
  if (opts.title) merged.setTitle(opts.title);
  merged.setProducer('Design Studio toolkit');

  for (const input of inputs) {
    const bytes = typeof input === 'string' ? readFileSync(resolve(input)) : input;
    const donor = await PDFDocument.load(bytes);
    const pageIndices = Array.from({ length: donor.getPageCount() }, (_, i) => i);
    const copiedPages = await merged.copyPages(donor, pageIndices);
    for (const page of copiedPages) {
      merged.addPage(page);
    }
  }

  const pdfBytes = await merged.save();
  const buffer = Buffer.from(pdfBytes);

  if (opts.output) {
    const outPath = resolve(opts.output);
    writeFileSync(outPath, buffer);
    return { path: outPath, size: buffer.length, pageCount: merged.getPageCount() };
  }

  return buffer;
}

// ---------------------------------------------------------------------------
// Watermark
// ---------------------------------------------------------------------------

/**
 * Add a text watermark to all pages of a PDF.
 *
 * @param {string|Buffer} input - File path or Buffer
 * @param {Object} opts
 * @param {string} opts.text - Watermark text
 * @param {number} [opts.fontSize=50]
 * @param {number} [opts.opacity=0.15]
 * @param {number} [opts.rotation=-45]
 * @param {[number, number, number]} [opts.color=[0.5, 0.5, 0.5]]
 * @param {string} [opts.output] - Output file path
 * @returns {Promise<Buffer|{path: string, size: number}>}
 */
export async function watermark(input, opts) {
  const bytes = typeof input === 'string' ? readFileSync(resolve(input)) : input;
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontSize = opts.fontSize || 50;
  const [r, g, b] = opts.color || [0.5, 0.5, 0.5];

  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(opts.text, fontSize);

    page.drawText(opts.text, {
      x: (width - textWidth) / 2,
      y: height / 2,
      size: fontSize,
      font,
      color: rgb(r, g, b),
      opacity: opts.opacity ?? 0.15,
      rotate: degrees(opts.rotation ?? -45),
    });
  }

  const pdfBytes = await doc.save();
  const buffer = Buffer.from(pdfBytes);

  if (opts.output) {
    const outPath = resolve(opts.output);
    writeFileSync(outPath, buffer);
    return { path: outPath, size: buffer.length };
  }

  return buffer;
}

// ---------------------------------------------------------------------------
// Images to PDF (proof sheet / gallery)
// ---------------------------------------------------------------------------

/**
 * Create a PDF from a set of images (one image per page, fitted to page).
 *
 * @param {Array<string>} imagePaths - Image file paths (PNG or JPEG)
 * @param {Object} [opts]
 * @param {string} [opts.title]
 * @param {string} [opts.output]
 * @param {number} [opts.padding=40]
 * @param {[number, number]} [opts.pageSize=[595.28, 841.89]] - A4 default
 * @returns {Promise<Buffer|{path: string, size: number, pageCount: number}>}
 */
export async function imagesToPdf(imagePaths, opts = {}) {
  const doc = await PDFDocument.create();
  if (opts.title) doc.setTitle(opts.title);
  doc.setProducer('Design Studio toolkit');

  const padding = opts.padding ?? 40;
  const [pageW, pageH] = opts.pageSize || [595.28, 841.89];

  for (const imgPath of imagePaths) {
    const imgBytes = readFileSync(resolve(imgPath));
    const ext = extname(imgPath).toLowerCase();

    let image;
    if (ext === '.png') {
      image = await doc.embedPng(imgBytes);
    } else if (ext === '.jpg' || ext === '.jpeg') {
      image = await doc.embedJpg(imgBytes);
    } else {
      console.warn(`Skipping unsupported format: ${imgPath}`);
      continue;
    }

    // Fit image to page (preserving aspect ratio)
    const maxW = pageW - padding * 2;
    const maxH = pageH - padding * 2;
    const scale = Math.min(maxW / image.width, maxH / image.height, 1);
    const drawW = image.width * scale;
    const drawH = image.height * scale;

    const page = doc.addPage([pageW, pageH]);
    page.drawImage(image, {
      x: (pageW - drawW) / 2,
      y: (pageH - drawH) / 2,
      width: drawW,
      height: drawH,
    });
  }

  const pdfBytes = await doc.save();
  const buffer = Buffer.from(pdfBytes);

  if (opts.output) {
    const outPath = resolve(opts.output);
    writeFileSync(outPath, buffer);
    return { path: outPath, size: buffer.length, pageCount: doc.getPageCount() };
  }

  return buffer;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function mapFontName(name) {
  const map = {
    'Helvetica': StandardFonts.Helvetica,
    'HelveticaBold': StandardFonts.HelveticaBold,
    'Helvetica-Bold': StandardFonts.HelveticaBold,
    'HelveticaOblique': StandardFonts.HelveticaOblique,
    'Helvetica-Oblique': StandardFonts.HelveticaOblique,
    'TimesRoman': StandardFonts.TimesRoman,
    'Times-Roman': StandardFonts.TimesRoman,
    'TimesBold': StandardFonts.TimesRomanBold,
    'Times-Bold': StandardFonts.TimesRomanBold,
    'Courier': StandardFonts.Courier,
    'CourierBold': StandardFonts.CourierBold,
    'Courier-Bold': StandardFonts.CourierBold,
  };
  return map[name] || StandardFonts.Helvetica;
}

function wrapText(text, font, fontSize, maxWidth) {
  const lines = [];
  const paragraphs = text.split('\n');

  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const width = font.widthOfTextAtSize(testLine, fontSize);

      if (width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }

    if (currentLine) lines.push(currentLine);
    if (paragraph === '') lines.push('');
  }

  return lines;
}

function detectImageFormat(buffer) {
  if (buffer[0] === 0x89 && buffer[1] === 0x50) return '.png';
  if (buffer[0] === 0xFF && buffer[1] === 0xD8) return '.jpg';
  return '.unknown';
}

// ---------------------------------------------------------------------------
// CLI mode
// ---------------------------------------------------------------------------

const isMain = process.argv[1] &&
  resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));

if (isMain) {
  const [command, ...rest] = process.argv.slice(2);
  const opts = {};
  const positionals = [];

  for (let i = 0; i < rest.length; i++) {
    if (rest[i]?.startsWith('--')) {
      const key = rest[i].replace(/^--/, '');
      if (rest[i + 1] !== undefined && !rest[i + 1].startsWith('--')) {
        opts[key] = rest[i + 1];
        i++;
      } else {
        opts[key] = true;
      }
    } else {
      positionals.push(rest[i]);
    }
  }

  if (!command || command === '--help' || command === '-h') {
    console.log(`
pdf-utils.js — PDF create/modify/merge (pdf-lib + pdfjs-dist)

Commands:
  create         --title <t> --output <file.pdf>                    Create empty PDF with title page
  info           <file.pdf>                                         PDF metadata + page sizes
  text           <file.pdf>                                         Extract text (needs pdfjs-dist)
  merge          <file1.pdf> <file2.pdf> ... --output <out.pdf>     Merge PDFs
  watermark      <file.pdf> --text "DRAFT" --output <out.pdf>       Add text watermark
  images-to-pdf  <img1.png> <img2.jpg> ... --output <out.pdf>       Create PDF from images
  add-image      <file.pdf> --image <img> --page <n> --x <n> --y <n> [--width <n>] --output <out.pdf>
`);
    process.exit(0);
  }

  try {
    switch (command) {
      case 'create': {
        const doc = await createPdf({ title: opts.title });
        const page = await addPage(doc, {
          text: opts.title || 'Untitled Document',
          fontSize: 36,
          y: 750,
        });
        if (opts.subtitle) {
          await addPage(doc); // just so we have the font
          // Actually add subtitle to first page
          const font = await doc.embedFont(StandardFonts.Helvetica);
          page.drawText(opts.subtitle, {
            x: 50, y: 700, size: 16, font, color: rgb(0.4, 0.4, 0.4),
          });
        }
        const pdfBytes = await doc.save();
        const outPath = resolve(opts.output || 'output.pdf');
        writeFileSync(outPath, pdfBytes);
        console.log(`✓ ${outPath} (${(pdfBytes.length / 1024).toFixed(1)}KB, ${doc.getPageCount()} page${doc.getPageCount() > 1 ? 's' : ''})`);
        break;
      }
      case 'info': {
        const file = positionals[0] || opts.input;
        if (!file) throw new Error('Provide a PDF file path');
        const result = await pdfInfo(file);
        console.log(JSON.stringify(result, null, 2));
        break;
      }
      case 'text': {
        const file = positionals[0] || opts.input;
        if (!file) throw new Error('Provide a PDF file path');
        const result = await extractText(file);
        console.log(JSON.stringify(result, null, 2));
        break;
      }
      case 'merge': {
        if (positionals.length < 2) throw new Error('Provide at least 2 PDF files to merge');
        const result = await merge(positionals, {
          output: opts.output || 'merged.pdf',
          title: opts.title,
        });
        console.log(`✓ ${result.path} (${(result.size / 1024).toFixed(1)}KB, ${result.pageCount} pages)`);
        break;
      }
      case 'watermark': {
        const file = positionals[0] || opts.input;
        if (!file) throw new Error('Provide a PDF file path');
        if (!opts.text) throw new Error('Provide --text for watermark');
        const result = await watermark(file, {
          text: opts.text,
          fontSize: opts.fontSize ? +opts.fontSize : undefined,
          opacity: opts.opacity ? +opts.opacity : undefined,
          rotation: opts.rotation ? +opts.rotation : undefined,
          output: opts.output || 'watermarked.pdf',
        });
        console.log(`✓ ${result.path} (${(result.size / 1024).toFixed(1)}KB)`);
        break;
      }
      case 'images-to-pdf': {
        if (positionals.length === 0) throw new Error('Provide image file paths');
        const result = await imagesToPdf(positionals, {
          output: opts.output || 'images.pdf',
          title: opts.title,
        });
        console.log(`✓ ${result.path} (${(result.size / 1024).toFixed(1)}KB, ${result.pageCount} pages)`);
        break;
      }
      case 'add-image': {
        const file = positionals[0] || opts.input;
        if (!file) throw new Error('Provide a PDF file path');
        if (!opts.image) throw new Error('Provide --image <path>');
        const bytes = readFileSync(resolve(file));
        const doc = await PDFDocument.load(bytes);
        const pageNum = (opts.page ? +opts.page : 1) - 1;
        const page = doc.getPages()[pageNum];
        if (!page) throw new Error(`Page ${pageNum + 1} not found`);
        await embedImage(doc, page, opts.image, {
          x: opts.x ? +opts.x : 0,
          y: opts.y ? +opts.y : 0,
          width: opts.width ? +opts.width : undefined,
          height: opts.height ? +opts.height : undefined,
        });
        const pdfBytes = await doc.save();
        const outPath = resolve(opts.output || 'stamped.pdf');
        writeFileSync(outPath, pdfBytes);
        console.log(`✓ ${outPath} (${(pdfBytes.length / 1024).toFixed(1)}KB)`);
        break;
      }
      default:
        console.error(`Unknown command: ${command}. Use --help for usage.`);
        process.exit(1);
    }
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
