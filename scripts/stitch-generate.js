#!/usr/bin/env node
/**
 * stitch-generate.js — AI design generation via Google Stitch SDK
 *
 * Generates HTML designs from text prompts using Google's Stitch AI,
 * optionally rendering them to PNG via the html-to-image pipeline.
 *
 * Part of the Design Studio toolkit.
 * Free during Google Labs phase. Not a core dependency — treat as bonus capability.
 *
 * Usage (CLI):
 *   node stitch-generate.js --prompt "A 300x250 luxury hotel banner ad" --output design.html
 *   node stitch-generate.js --prompt "..." --render --width 300 --height 250 --output ad.png
 *   node stitch-generate.js --prompt "..." --render --scale 2 --output ad-2x.png
 *
 * Usage (ESM import):
 *   import { stitchGenerate, stitchEdit, createStitchClient } from './stitch-generate.js';
 *   const { html, imageUrl, screen } = await stitchGenerate({ prompt: '...', device: 'DESKTOP' });
 *
 * Requires: STITCH_API_KEY env var (obtain from stitch.withgoogle.com)
 */

import { Stitch, StitchToolClient } from '@google/stitch-sdk';
import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ---------------------------------------------------------------------------
// Environment loading + client management — reuse connection across calls
// ---------------------------------------------------------------------------

function loadLocalEnv() {
  const candidates = [
    resolve(__dirname, '..', '.env'),
    process.env.AGENT_ENV_FILE,
  ].filter(Boolean);

  for (const file of candidates) {
    if (!existsSync(file)) continue;
    const raw = readFileSync(file, 'utf-8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const match = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
      if (!match) continue;
      const [, key, value] = match;
      if (process.env[key] === undefined) {
        process.env[key] = value.replace(/^['"]|['"]$/g, '');
      }
    }
  }
}

loadLocalEnv();

/** @type {StitchToolClient|null} */
let _client = null;
/** @type {Stitch|null} */
let _stitch = null;

/**
 * Get or create a connected Stitch client.
 * Reuses the connection for multiple calls in the same process.
 *
 * @param {string} [apiKey] - Stitch API key (defaults to STITCH_API_KEY env var)
 * @returns {Promise<{ client: StitchToolClient, stitch: Stitch }>}
 */
export async function createStitchClient(apiKey) {
  const key = apiKey || process.env.STITCH_API_KEY;
  const accessToken = process.env.STITCH_ACCESS_TOKEN;
  const projectId = process.env.GOOGLE_CLOUD_PROJECT;

  if (!key && !(accessToken && projectId)) {
    throw new Error('Set STITCH_API_KEY or STITCH_ACCESS_TOKEN + GOOGLE_CLOUD_PROJECT. Get credentials from stitch.withgoogle.com');
  }

  if (!_client) {
    _client = key
      ? new StitchToolClient({ apiKey: key })
      : new StitchToolClient({ accessToken, projectId });
    await _client.connect();
    _stitch = new Stitch(_client);
  }

  return { client: _client, stitch: _stitch };
}

export async function checkStitchAuth() {
  const hasApiKey = Boolean(process.env.STITCH_API_KEY);
  const hasOAuth = Boolean(process.env.STITCH_ACCESS_TOKEN && process.env.GOOGLE_CLOUD_PROJECT);

  if (!hasApiKey && !hasOAuth) {
    return {
      ok: false,
      mode: 'none',
      message: 'No Stitch credentials found. Set STITCH_API_KEY or STITCH_ACCESS_TOKEN + GOOGLE_CLOUD_PROJECT.',
    };
  }

  try {
    const { client } = await createStitchClient();
    await client.listTools();
    await closeStitchClient();
    return {
      ok: true,
      mode: hasApiKey ? 'api-key' : 'oauth',
      message: 'Stitch authentication succeeded.',
    };
  } catch (err) {
    await closeStitchClient().catch(() => {});
    return {
      ok: false,
      mode: hasApiKey ? 'api-key' : 'oauth',
      message: `Stitch authentication failed: ${err.message}`,
    };
  }
}

/**
 * Close the Stitch client connection. Call when done with all operations.
 */
export async function closeStitchClient() {
  if (_client) {
    await _client.close();
    _client = null;
    _stitch = null;
  }
}

// ---------------------------------------------------------------------------
// Core operations
// ---------------------------------------------------------------------------

/**
 * @typedef {Object} GenerateOptions
 * @property {string}  prompt      - Design description
 * @property {string}  [project]   - Project name (default: 'Design Studio')
 * @property {'MOBILE'|'DESKTOP'|'TABLET'|'AGNOSTIC'} [device] - Device type (default: 'DESKTOP')
 * @property {'GEMINI_3_FLASH'|'GEMINI_3_1_PRO'} [model] - Model ID (default: server picks)
 * @property {string}  [outputDir] - Directory to save HTML + image (optional)
 * @property {string}  [name]      - Base filename without extension (default: 'design')
 */

/**
 * @typedef {Object} GenerateResult
 * @property {string}       html       - Downloaded HTML content
 * @property {string}       htmlUrl    - Original HTML download URL
 * @property {string|null}  imageUrl   - Screenshot download URL (or null)
 * @property {Buffer|null}  image      - Downloaded screenshot buffer (or null)
 * @property {string}       projectId  - Stitch project ID
 * @property {string}       screenId   - Stitch screen ID
 * @property {Object}       screen     - Raw Screen object for chaining (edit/variants)
 * @property {Object}       project    - Raw Project object for further operations
 */

/**
 * Generate a design from a text prompt.
 *
 * @param {GenerateOptions} opts
 * @returns {Promise<GenerateResult>}
 */
export async function stitchGenerate(opts) {
  const { stitch } = await createStitchClient();
  const projectName = opts.project || 'Design Studio';
  const device = opts.device || 'DESKTOP';

  const project = await stitch.createProject(projectName);
  const screen = await project.generate(opts.prompt, device, opts.model);

  // Download HTML
  const htmlUrl = await screen.getHtml();
  let html = '';
  if (htmlUrl) {
    const resp = await fetch(htmlUrl);
    if (resp.ok) html = await resp.text();
  }

  // Download screenshot
  const imageUrl = await screen.getImage();
  let image = null;
  if (imageUrl) {
    const resp = await fetch(imageUrl);
    if (resp.ok) image = Buffer.from(await resp.arrayBuffer());
  }

  // Save to disk if outputDir specified
  if (opts.outputDir) {
    mkdirSync(opts.outputDir, { recursive: true });
    const base = opts.name || 'design';
    if (html) writeFileSync(resolve(opts.outputDir, `${base}.html`), html);
    if (image) writeFileSync(resolve(opts.outputDir, `${base}-screenshot.png`), image);
  }

  return {
    html,
    htmlUrl: htmlUrl || '',
    imageUrl: imageUrl || '',
    image,
    projectId: project.id,
    screenId: screen.id,
    screen,
    project,
  };
}

/**
 * @typedef {Object} EditOptions
 * @property {Object}  screen  - Screen object from a previous generate/edit call
 * @property {string}  prompt  - Edit instructions
 * @property {'MOBILE'|'DESKTOP'|'TABLET'|'AGNOSTIC'} [device] - Device type
 * @property {string}  [outputDir] - Directory to save output
 * @property {string}  [name]  - Base filename (default: 'edited')
 */

/**
 * Edit an existing design with a text prompt.
 *
 * @param {EditOptions} opts
 * @returns {Promise<GenerateResult>}
 */
export async function stitchEdit(opts) {
  const device = opts.device || 'DESKTOP';
  const edited = await opts.screen.edit(opts.prompt, device);

  const htmlUrl = await edited.getHtml();
  let html = '';
  if (htmlUrl) {
    const resp = await fetch(htmlUrl);
    if (resp.ok) html = await resp.text();
  }

  const imageUrl = await edited.getImage();
  let image = null;
  if (imageUrl) {
    const resp = await fetch(imageUrl);
    if (resp.ok) image = Buffer.from(await resp.arrayBuffer());
  }

  if (opts.outputDir) {
    mkdirSync(opts.outputDir, { recursive: true });
    const base = opts.name || 'edited';
    if (html) writeFileSync(resolve(opts.outputDir, `${base}.html`), html);
    if (image) writeFileSync(resolve(opts.outputDir, `${base}-screenshot.png`), image);
  }

  return {
    html,
    htmlUrl: htmlUrl || '',
    imageUrl: imageUrl || '',
    image,
    projectId: edited.projectId,
    screenId: edited.id,
    screen: edited,
    project: null, // edit doesn't return project ref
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

  for (let i = 0; i < args.length; i++) {
    const key = args[i]?.replace(/^--/, '');
    // Boolean flags (no value)
    if (key === 'render') {
      opts.render = true;
      continue;
    }
    if (args[i + 1] !== undefined && !args[i + 1].startsWith('--')) {
      opts[key] = args[i + 1];
      i++;
    }
  }

  const showUsage = () => {
    const out = args.includes('--help') || args.includes('-h') ? console.log : console.error;
    out('Usage: node stitch-generate.js --prompt "..." [--output file.html] [--render --width 300 --height 250]');
    out('\nOptions:');
    out('  --check-auth  Verify Stitch credentials without generating a design');
    out('  --prompt    Design description (required)');
    out('  --output    Output file path (.html or .png with --render)');
    out('  --device    MOBILE | DESKTOP | TABLET | AGNOSTIC (default: DESKTOP)');
    out('  --model     GEMINI_3_FLASH | GEMINI_3_1_PRO');
    out('  --render    Also render HTML to PNG via html-to-image');
    out('  --width     Render width in px (default: 300)');
    out('  --height    Render height in px (default: 250)');
    out('  --scale     Render scale factor (default: 2)');
  };

  if (args.includes('--help') || args.includes('-h')) {
    showUsage();
    process.exit(0);
  }

  if (args.includes('--check-auth')) {
    const status = await checkStitchAuth();
    console.log(status.message);
    console.log(`Mode: ${status.mode}`);
    process.exit(status.ok ? 0 : 1);
  }

  if (!opts.prompt) {
    showUsage();
    process.exit(1);
  }

  try {
    console.log('Generating design...');
    const result = await stitchGenerate({
      prompt: opts.prompt,
      device: opts.device || 'DESKTOP',
      model: opts.model,
    });

    // Determine output paths
    const outputBase = opts.output
      ? resolve(opts.output).replace(/\.(html|png|jpg)$/, '')
      : resolve('stitch-output');

    // Always save HTML
    const htmlPath = `${outputBase}.html`;
    writeFileSync(htmlPath, result.html);
    console.log(`✓ HTML: ${htmlPath} (${(result.html.length / 1024).toFixed(1)}KB)`);

    // Save screenshot from Stitch
    if (result.image) {
      const screenshotPath = `${outputBase}-screenshot.png`;
      writeFileSync(screenshotPath, result.image);
      console.log(`✓ Screenshot: ${screenshotPath} (${(result.image.length / 1024).toFixed(1)}KB)`);
    }

    // Optionally render via html-to-image pipeline
    if (opts.render) {
      const { htmlToImage } = await import('./html-to-image.js');
      const width = parseInt(opts.width || '300', 10);
      const height = parseInt(opts.height || '250', 10);
      const scale = parseFloat(opts.scale || '2');
      const pngPath = `${outputBase}-${width}x${height}@${scale}x.png`;

      const renderResult = await htmlToImage({
        html: htmlPath,
        width,
        height,
        scale,
        output: pngPath,
      });

      console.log(`✓ Rendered: ${renderResult.path} (${(renderResult.size / 1024).toFixed(1)}KB, ${width}×${height}@${scale}x)`);
    }

    console.log(`\nProject: ${result.projectId} | Screen: ${result.screenId}`);
    await closeStitchClient();
  } catch (err) {
    console.error('Error:', err.message);
    await closeStitchClient();
    process.exit(1);
  }
}
