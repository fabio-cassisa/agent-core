#!/usr/bin/env node
/**
 * html-to-image.js — Convert HTML/CSS to PNG/JPEG via Playwright
 *
 * The core "compositing" tool for the Design Studio toolkit.
 * Uses the browser as a rendering engine — Chrome-grade typography,
 * CSS gradients, filters, blend modes, all just work.
 *
 * Usage (CLI):
 *   node html-to-image.js --html input.html --width 300 --height 250 --output ad.png
 *   node html-to-image.js --html input.html --width 970 --height 250 --scale 2 --format jpeg --quality 90
 *   echo '<div style="...">Hello</div>' | node html-to-image.js --width 300 --height 250 --output ad.png
 *
 * Usage (ESM import):
 *   import { htmlToImage } from './html-to-image.js';
 *   const buffer = await htmlToImage({ html: '<div>Hello</div>', width: 300, height: 250 });
 */

import { chromium } from 'playwright';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

/**
 * @typedef {Object} HtmlToImageOptions
 * @property {string}  html      - Raw HTML string or path to .html file
 * @property {number}  [width]   - Viewport width in px (default: 300)
 * @property {number}  [height]  - Viewport height in px (default: 250)
 * @property {number}  [scale]   - Device scale factor for retina output (default: 1)
 * @property {'png'|'jpeg'} [format] - Output format (default: 'png')
 * @property {number}  [quality] - JPEG quality 0-100 (only for jpeg)
 * @property {string}  [output]  - File path to write. If null, returns Buffer.
 * @property {boolean} [fullPage] - Capture full scrollable page (default: false)
 */

/**
 * Convert HTML to an image buffer or file.
 *
 * @param {HtmlToImageOptions} opts
 * @returns {Promise<Buffer|{path: string, size: number, width: number, height: number, scale: number, format: string}>}
 */
export async function htmlToImage({
  html,
  width = 300,
  height = 250,
  scale = 1,
  format = 'png',
  quality = undefined,
  output = null,
  fullPage = false,
}) {
  const browser = await chromium.launch({ headless: true });

  try {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: scale,
    });

    // Determine if html is a file path or raw HTML string
    const isFilePath = (html.endsWith('.html') || html.endsWith('.htm')) &&
      existsSync(resolve(html));

    if (isFilePath) {
      // Navigate via file:// URL — preserves the file's directory as base URL
      // so relative paths (./assets/foo.png, ./fonts/bar.woff2) resolve correctly.
      const fileUrl = pathToFileURL(resolve(html)).href;
      await page.goto(fileUrl, { waitUntil: 'networkidle' });
    } else {
      // Raw HTML string (or piped stdin) — use setContent (no base URL)
      let content = html;

      // If it looked like a path but didn't exist, try reading anyway for compat
      if (html.endsWith('.html') || html.endsWith('.htm')) {
        try {
          content = readFileSync(resolve(html), 'utf-8');
        } catch {
          // Not a file — treat as raw HTML string
        }
      }

      // Wrap bare HTML in a minimal document if no <html> tag present
      if (!content.includes('<html') && !content.includes('<!DOCTYPE')) {
        content = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: ${width}px; height: ${height}px; overflow: hidden; }
</style></head><body>${content}</body></html>`;
      }

      await page.setContent(content, { waitUntil: 'networkidle' });
    }

    const screenshotOptions = {
      type: format,
      fullPage,
    };
    if (format === 'jpeg' && quality !== undefined) {
      screenshotOptions.quality = quality;
    }

    const buffer = await page.screenshot(screenshotOptions);

    if (output) {
      const outputPath = resolve(output);
      writeFileSync(outputPath, buffer);
      return { path: outputPath, size: buffer.length, width, height, scale, format };
    }

    return buffer;
  } finally {
    await browser.close();
  }
}

// ---------------------------------------------------------------------------
// CLI mode
// ---------------------------------------------------------------------------
const isMain = process.argv[1] &&
  resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));

if (isMain) {
  const args = process.argv.slice(2);
  const opts = {};
  for (let i = 0; i < args.length; i += 2) {
    const key = args[i]?.replace(/^--/, '');
    if (key && args[i + 1] !== undefined) {
      opts[key] = args[i + 1];
    }
  }

  // Support piped stdin
  const getHtml = () => {
    if (opts.html) return Promise.resolve(opts.html);
    return new Promise((res, rej) => {
      if (process.stdin.isTTY) {
        rej(new Error('Provide --html <file-or-string> or pipe HTML via stdin'));
        return;
      }
      let data = '';
      process.stdin.setEncoding('utf-8');
      process.stdin.on('data', (chunk) => (data += chunk));
      process.stdin.on('end', () => res(data));
    });
  };

  try {
    const html = await getHtml();
    const result = await htmlToImage({
      html,
      width: parseInt(opts.width || '300', 10),
      height: parseInt(opts.height || '250', 10),
      scale: parseFloat(opts.scale || '1'),
      format: opts.format || 'png',
      quality: opts.quality ? parseInt(opts.quality, 10) : undefined,
      output: opts.output || `output.${opts.format || 'png'}`,
    });

    if (typeof result === 'object' && result.path) {
      console.log(
        `✓ Saved: ${result.path} (${(result.size / 1024).toFixed(1)}KB, ${result.width}×${result.height}@${result.scale}x, ${result.format})`
      );
    }
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}
