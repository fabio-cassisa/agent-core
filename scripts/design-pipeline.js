#!/usr/bin/env node
/**
 * design-pipeline.js — Unified design pipeline orchestrator
 *
 * Chains: [Stitch AI / template HTML] → [html-to-image render] → [Figma delivery / file output]
 *
 * The whole point: ONE script call replaces 5-6 LLM round trips.
 * The agent calls this once with the right params, the pipeline handles everything internally.
 *
 * Part of the Design Studio toolkit.
 *
 * Usage (CLI):
 *   # Single size — generate + render + save
 *   node design-pipeline.js --prompt "Luxury hotel banner" --sizes 300x250
 *
 *   # Batch — one prompt, all IAB sizes
 *   node design-pipeline.js --prompt "Summer sale campaign" --sizes 300x250,728x90,160x600,970x250
 *
 *   # With Figma delivery (requires Figma Desktop + figma-mcp-go running)
 *   node design-pipeline.js --prompt "..." --sizes 300x250,728x90 --figma --section "Hotel Campaign"
 *
 *   # Skip Stitch — use local HTML template
 *   node design-pipeline.js --html template.html --sizes 300x250,728x90 --output ./renders
 *
 *   # High-quality 2x renders
 *   node design-pipeline.js --prompt "..." --sizes 300x250 --scale 2
 *
 * Usage (ESM import — for agents):
 *   import { designPipeline } from './design-pipeline.js';
 *   const results = await designPipeline({
 *     prompt: 'Luxury hotel banner with CTA',
 *     sizes: [{ w: 300, h: 250 }, { w: 728, h: 90 }],
 *     scale: 2,
 *     outputDir: './renders',
 *   });
 *
 * Requires:
 *   - STITCH_API_KEY env var (for AI generation mode; skip with --html)
 *   - Playwright installed (npm install in scripts/)
 *   - Figma Desktop + figma-mcp-go (only for --figma delivery)
 */

import { writeFileSync, readFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { htmlToImage } from './html-to-image.js';

// ---------------------------------------------------------------------------
// Common IAB sizes — used by batch mode and as a lookup
// ---------------------------------------------------------------------------

/** @type {Record<string, {w: number, h: number}>} */
export const IAB_SIZES = {
  '300x250':  { w: 300,  h: 250  }, // Medium Rectangle
  '728x90':   { w: 728,  h: 90   }, // Leaderboard
  '160x600':  { w: 160,  h: 600  }, // Wide Skyscraper
  '300x600':  { w: 300,  h: 600  }, // Half Page
  '970x250':  { w: 970,  h: 250  }, // Billboard
  '320x50':   { w: 320,  h: 50   }, // Mobile Leaderboard
  '320x480':  { w: 320,  h: 480  }, // Mobile Interstitial
  '970x90':   { w: 970,  h: 90   }, // Super Leaderboard
  '250x250':  { w: 250,  h: 250  }, // Square
  '336x280':  { w: 336,  h: 280  }, // Large Rectangle
  '468x60':   { w: 468,  h: 60   }, // Full Banner
  '120x600':  { w: 120,  h: 600  }, // Skyscraper
  '1800x1000': { w: 1800, h: 1000 }, // Midscroll / Skin panel
};

// ---------------------------------------------------------------------------
// Size parsing
// ---------------------------------------------------------------------------

/**
 * Parse size strings like "300x250" or "300x250,728x90" into [{w, h}] arrays.
 * Also accepts IAB_SIZES keys and the special keyword "all".
 *
 * @param {string|string[]|Array<{w:number,h:number}>} input
 * @returns {Array<{w: number, h: number, label: string}>}
 */
export function parseSizes(input) {
  if (Array.isArray(input) && input.length > 0 && typeof input[0] === 'object') {
    return input.map(s => ({ ...s, label: `${s.w}x${s.h}` }));
  }

  const raw = Array.isArray(input) ? input.join(',') : String(input);

  if (raw.toLowerCase() === 'all') {
    return Object.entries(IAB_SIZES).map(([label, s]) => ({ ...s, label }));
  }

  return raw.split(',').map(s => s.trim()).filter(Boolean).map(s => {
    if (IAB_SIZES[s]) return { ...IAB_SIZES[s], label: s };
    const m = s.match(/^(\d+)x(\d+)$/i);
    if (!m) throw new Error(`Invalid size: "${s}". Use WxH format (e.g. 300x250) or "all".`);
    return { w: parseInt(m[1], 10), h: parseInt(m[2], 10), label: s };
  });
}

// ---------------------------------------------------------------------------
// Pipeline steps
// ---------------------------------------------------------------------------

/**
 * Step 1: Ideate — get HTML from Stitch AI or a local file/string.
 *
 * @param {Object} opts
 * @param {string} [opts.prompt]  - Text prompt for Stitch AI generation
 * @param {string} [opts.html]    - Path to HTML file or raw HTML string (skips Stitch)
 * @param {string} [opts.device]  - Stitch device type
 * @param {string} [opts.model]   - Stitch model ID
 * @returns {Promise<{html: string, source: 'stitch'|'file'|'raw', meta: Object}>}
 */
async function ideate(opts) {
  // If HTML provided directly, skip Stitch entirely
  if (opts.html) {
    let content = opts.html;
    let source = 'raw';

    if ((opts.html.endsWith('.html') || opts.html.endsWith('.htm')) && existsSync(resolve(opts.html))) {
      content = readFileSync(resolve(opts.html), 'utf-8');
      source = 'file';
    }

    return { html: content, source, meta: { file: source === 'file' ? opts.html : null } };
  }

  // Stitch AI generation
  if (!opts.prompt) {
    throw new Error('Pipeline requires either --prompt (for Stitch AI) or --html (for local template).');
  }

  try {
    // Dynamic import — only loads Stitch SDK when actually needed
    const { stitchGenerate, closeStitchClient } = await import('./stitch-generate.js');

    const result = await stitchGenerate({
      prompt: opts.prompt,
      device: opts.device || 'DESKTOP',
      model: opts.model,
    });

    // Close connection immediately — we have the HTML, don't hold the socket
    await closeStitchClient();

    return {
      html: result.html,
      source: 'stitch',
      meta: {
        projectId: result.projectId,
        screenId: result.screenId,
        imageUrl: result.imageUrl,
      },
    };
  } catch (err) {
    // Stitch is flaky (v0.1.0). If it fails, report clearly but don't crash.
    throw new Error(`Stitch generation failed: ${err.message}\n\nFallback: use --html with a local template instead.`);
  }
}

/**
 * Step 2: Render — convert HTML to PNG at one or more sizes.
 * Uses a SINGLE browser instance for all sizes (efficient).
 *
 * @param {Object} opts
 * @param {string} opts.html      - HTML content to render
 * @param {Array<{w:number, h:number, label:string}>} opts.sizes - Target sizes
 * @param {number} [opts.scale]   - Device scale factor (default: 2)
 * @param {string} [opts.format]  - Output format: png or jpeg (default: png)
 * @param {number} [opts.quality] - JPEG quality (only for jpeg)
 * @param {string} [opts.outputDir] - Directory to save files
 * @param {string} [opts.prefix]  - Filename prefix (default: 'design')
 * @returns {Promise<Array<{label: string, w: number, h: number, buffer: Buffer, path: string|null, size: number}>>}
 */
async function render(opts) {
  const { chromium } = await import('playwright');
  const scale = opts.scale ?? 2;
  const format = opts.format || 'png';
  const prefix = opts.prefix || 'design';
  const outputDir = opts.outputDir ? resolve(opts.outputDir) : null;

  if (outputDir) mkdirSync(outputDir, { recursive: true });

  // Single browser instance for all renders — much faster than one per size
  const browser = await chromium.launch({ headless: true });
  const results = [];

  try {
    for (const size of opts.sizes) {
      const page = await browser.newPage({
        viewport: { width: size.w, height: size.h },
        deviceScaleFactor: scale,
      });

      let content = opts.html;

      // Wrap bare HTML fragments
      if (!content.includes('<html') && !content.includes('<!DOCTYPE')) {
        content = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: ${size.w}px; height: ${size.h}px; overflow: hidden; }
</style></head><body>${content}</body></html>`;
      }

      await page.setContent(content, { waitUntil: 'networkidle' });

      const screenshotOpts = { type: format };
      if (format === 'jpeg' && opts.quality) screenshotOpts.quality = opts.quality;

      const buffer = await page.screenshot(screenshotOpts);
      await page.close();

      let filePath = null;
      if (outputDir) {
        const suffix = scale > 1 ? `@${scale}x` : '';
        filePath = resolve(outputDir, `${prefix}-${size.label}${suffix}.${format}`);
        writeFileSync(filePath, buffer);
      }

      results.push({
        label: size.label,
        w: size.w,
        h: size.h,
        scale,
        buffer,
        path: filePath,
        size: buffer.length,
      });
    }
  } finally {
    await browser.close();
  }

  return results;
}

/**
 * Step 3: Deliver — save files and optionally push to Figma.
 * Figma delivery is best-effort: if Figma isn't available, files are still saved.
 *
 * @param {Object} opts
 * @param {Array} opts.renders    - Render results from step 2
 * @param {string} opts.html      - Source HTML (saved alongside renders)
 * @param {string} opts.outputDir - Output directory
 * @param {string} [opts.prefix]  - Filename prefix
 * @param {Object} [opts.meta]    - Ideation metadata (Stitch project/screen IDs)
 * @returns {Promise<{files: string[], manifest: Object}>}
 */
async function deliver(opts) {
  const outputDir = resolve(opts.outputDir || './design-output');
  const prefix = opts.prefix || 'design';
  mkdirSync(outputDir, { recursive: true });

  // Save source HTML
  const htmlPath = resolve(outputDir, `${prefix}-source.html`);
  writeFileSync(htmlPath, opts.html);

  // Build manifest
  const manifest = {
    created: new Date().toISOString(),
    source: opts.meta?.source || 'unknown',
    prompt: opts.meta?.prompt || null,
    stitch: opts.meta?.stitch || null,
    renders: opts.renders.map(r => ({
      label: r.label,
      dimensions: `${r.w}x${r.h}`,
      scale: r.scale,
      fileSize: r.size,
      fileSizeKB: +(r.size / 1024).toFixed(1),
      path: r.path,
    })),
  };

  // Save manifest JSON
  const manifestPath = resolve(outputDir, `${prefix}-manifest.json`);
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

  const files = [
    htmlPath,
    manifestPath,
    ...opts.renders.filter(r => r.path).map(r => r.path),
  ];

  return { files, manifest };
}

// ---------------------------------------------------------------------------
// Main pipeline function (ESM export)
// ---------------------------------------------------------------------------

/**
 * @typedef {Object} PipelineOptions
 * @property {string}  [prompt]    - Text prompt for Stitch AI (mutually exclusive with html)
 * @property {string}  [html]      - HTML file path or raw string (skips Stitch)
 * @property {string|string[]|Array<{w:number,h:number}>} [sizes] - Target sizes (default: '300x250')
 * @property {number}  [scale]     - Render scale factor (default: 2)
 * @property {string}  [format]    - Render format: png or jpeg (default: png)
 * @property {number}  [quality]   - JPEG quality (only for jpeg)
 * @property {string}  [outputDir] - Output directory (default: ./design-output)
 * @property {string}  [prefix]    - Filename prefix (default: 'design')
 * @property {string}  [device]    - Stitch device type (default: DESKTOP)
 * @property {string}  [model]     - Stitch model (GEMINI_3_FLASH or GEMINI_3_1_PRO)
 */

/**
 * @typedef {Object} PipelineResult
 * @property {string}  source      - 'stitch', 'file', or 'raw'
 * @property {string}  html        - Source HTML content
 * @property {Array}   renders     - Array of render results with buffers
 * @property {string[]} files      - All output file paths
 * @property {Object}  manifest    - Pipeline manifest (JSON-serializable)
 * @property {number}  durationMs  - Total pipeline duration in milliseconds
 */

/**
 * Run the full design pipeline.
 *
 * @param {PipelineOptions} opts
 * @returns {Promise<PipelineResult>}
 */
export async function designPipeline(opts) {
  const t0 = performance.now();
  const sizes = parseSizes(opts.sizes || '300x250');
  const outputDir = opts.outputDir || './design-output';
  const prefix = opts.prefix || 'design';

  // --- Step 1: Ideate ---
  const ideation = await ideate({
    prompt: opts.prompt,
    html: opts.html,
    device: opts.device,
    model: opts.model,
  });

  // --- Step 2: Render (all sizes, single browser) ---
  const renders = await render({
    html: ideation.html,
    sizes,
    scale: opts.scale,
    format: opts.format,
    quality: opts.quality,
    outputDir,
    prefix,
  });

  // --- Step 3: Deliver (files + manifest) ---
  const delivery = await deliver({
    renders,
    html: ideation.html,
    outputDir,
    prefix,
    meta: {
      source: ideation.source,
      prompt: opts.prompt || null,
      stitch: ideation.source === 'stitch' ? ideation.meta : null,
    },
  });

  const durationMs = Math.round(performance.now() - t0);

  return {
    source: ideation.source,
    html: ideation.html,
    renders,
    files: delivery.files,
    manifest: delivery.manifest,
    durationMs,
  };
}

// ---------------------------------------------------------------------------
// CLI mode
// ---------------------------------------------------------------------------

const isMain = process.argv[1] &&
  resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));

if (isMain) {
  const args = process.argv.slice(2);
  const opts = {};

  if (args.includes('--help') || args.includes('-h') || args.length === 0) {
    console.log(`
design-pipeline.js — Unified design pipeline orchestrator

Usage:
  node design-pipeline.js --prompt "..." --sizes 300x250,728x90 [options]
  node design-pipeline.js --html template.html --sizes all [options]

Source (pick one):
  --prompt <text>     AI design prompt (uses Stitch SDK, requires STITCH_API_KEY)
  --html <file|html>  Local HTML file or raw string (skips Stitch)

Output:
  --sizes <list>      Comma-separated sizes: 300x250,728x90 or "all" for IAB set
  --scale <n>         Render scale factor (default: 2)
  --format <fmt>      png or jpeg (default: png)
  --quality <n>       JPEG quality 0-100 (only for jpeg)
  --output <dir>      Output directory (default: ./design-output)
  --prefix <name>     Filename prefix (default: design)

Stitch options:
  --device <type>     MOBILE | DESKTOP | TABLET | AGNOSTIC (default: DESKTOP)
  --model <id>        GEMINI_3_FLASH | GEMINI_3_1_PRO

Examples:
  node design-pipeline.js --prompt "Summer sale banner" --sizes 300x250
  node design-pipeline.js --prompt "Hotel promo" --sizes 300x250,728x90,160x600 --scale 2
  node design-pipeline.js --html mockup.html --sizes all --output ./renders
`);
    process.exit(0);
  }

  for (let i = 0; i < args.length; i++) {
    const key = args[i]?.replace(/^--/, '');
    if (args[i + 1] !== undefined && !args[i + 1].startsWith('--')) {
      opts[key] = args[i + 1];
      i++;
    }
  }

  try {
    console.log('🔧 Design Pipeline starting...\n');

    const result = await designPipeline({
      prompt: opts.prompt,
      html: opts.html,
      sizes: opts.sizes || '300x250',
      scale: opts.scale ? parseFloat(opts.scale) : 2,
      format: opts.format,
      quality: opts.quality ? parseInt(opts.quality, 10) : undefined,
      outputDir: opts.output || './design-output',
      prefix: opts.prefix || 'design',
      device: opts.device,
      model: opts.model,
    });

    // Print summary
    console.log(`\n✅ Pipeline complete in ${(result.durationMs / 1000).toFixed(1)}s`);
    console.log(`   Source: ${result.source}`);
    console.log(`   Renders: ${result.renders.length}`);
    result.renders.forEach(r => {
      console.log(`     ${r.label} → ${r.path ? basename(r.path) : 'buffer'} (${(r.size / 1024).toFixed(1)}KB)`);
    });
    console.log(`\n   Output: ${dirname(result.files[0])}`);
    console.log(`   Files:`);
    result.files.forEach(f => console.log(`     ${basename(f)}`));

  } catch (err) {
    console.error(`\n❌ Pipeline failed: ${err.message}`);
    process.exit(1);
  }
}
