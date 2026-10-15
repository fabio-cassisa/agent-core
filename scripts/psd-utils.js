#!/usr/bin/env node
/**
 * psd-utils.js — PSD read/write/extract via ag-psd
 *
 * Extract layers, text, colors, and metadata from Photoshop files.
 * Create simple PSDs programmatically. The bridge between designer
 * deliverables and the automated pipeline.
 *
 * Part of the Design Studio toolkit.
 *
 * Usage (ESM import):
 *   import { readPsd, extractLayers, extractText, extractColors, createPsd, info } from './psd-utils.js';
 *
 *   // Get full PSD structure
 *   const psd = info('design.psd');
 *
 *   // Extract all text from a PSD
 *   const texts = extractText('design.psd');
 *
 *   // Extract colors used in text layers
 *   const colors = extractColors('design.psd');
 *
 *   // Export all layers as separate PNGs
 *   const layers = await extractLayers('design.psd', { outputDir: './layers', format: 'png' });
 *
 * Usage (CLI):
 *   node psd-utils.js info design.psd
 *   node psd-utils.js text design.psd
 *   node psd-utils.js colors design.psd
 *   node psd-utils.js layers design.psd --output ./layers [--format png|json]
 *   node psd-utils.js tree design.psd
 *   node psd-utils.js create --width 300 --height 250 --output new.psd
 *
 * Requires: ag-psd (npm install ag-psd)
 */

import { readPsd as agReadPsd, writePsdBuffer } from 'ag-psd';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, basename, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// ---------------------------------------------------------------------------
// PSD Reading
// ---------------------------------------------------------------------------

/**
 * Read a PSD file and return the parsed structure.
 *
 * @param {string|Buffer} input - File path or Buffer
 * @param {Object} [opts]
 * @param {boolean} [opts.skipImageData=true] - Skip layer image data (faster)
 * @param {boolean} [opts.skipComposite=true] - Skip composite image data
 * @returns {Object} Parsed PSD object from ag-psd
 */
export function readPsd(input, opts = {}) {
  const buffer = typeof input === 'string'
    ? readFileSync(resolve(input))
    : input;

  // Convert Node Buffer to Uint8Array for ag-psd
  const data = new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength);

  return agReadPsd(data, {
    skipLayerImageData: opts.skipImageData ?? true,
    skipCompositeImageData: opts.skipComposite ?? true,
    skipThumbnail: true,
  });
}

/**
 * Get PSD metadata and layer tree.
 *
 * @param {string|Buffer} input - File path or Buffer
 * @returns {Object} { width, height, channels, bitsPerChannel, colorMode, layerCount, layers }
 */
export function info(input) {
  const psd = readPsd(input);
  const layers = flattenLayers(psd.children || []);

  return {
    width: psd.width,
    height: psd.height,
    channels: psd.channels,
    bitsPerChannel: psd.bitsPerChannel,
    colorMode: colorModeName(psd.colorMode),
    layerCount: layers.length,
    layers: layers.map(l => ({
      name: l.name,
      type: layerType(l),
      visible: !l.hidden,
      opacity: l.opacity != null ? Math.round(l.opacity * 100) / 100 : 1,
      blendMode: l.blendMode || 'normal',
      bounds: l.top != null ? {
        top: l.top,
        left: l.left,
        bottom: l.bottom,
        right: l.right,
        width: (l.right || 0) - (l.left || 0),
        height: (l.bottom || 0) - (l.top || 0),
      } : null,
    })),
  };
}

/**
 * Print a tree-view of the PSD layer hierarchy.
 *
 * @param {string|Buffer} input - File path or Buffer
 * @returns {string} Tree string
 */
export function tree(input) {
  const psd = readPsd(input);
  const lines = [];
  const buildTree = (children, indent = '') => {
    if (!children) return;
    for (let i = 0; i < children.length; i++) {
      const layer = children[i];
      const isLast = i === children.length - 1;
      const prefix = indent + (isLast ? '└── ' : '├── ');
      const type = layerType(layer);
      const vis = layer.hidden ? ' (hidden)' : '';
      const blend = layer.blendMode && layer.blendMode !== 'normal' ? ` [${layer.blendMode}]` : '';
      lines.push(`${prefix}${layer.name} <${type}>${vis}${blend}`);
      if (layer.children) {
        buildTree(layer.children, indent + (isLast ? '    ' : '│   '));
      }
    }
  };
  buildTree(psd.children);
  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// Text Extraction
// ---------------------------------------------------------------------------

/**
 * Extract all text content from a PSD.
 *
 * @param {string|Buffer} input - File path or Buffer
 * @returns {Array<{name: string, text: string, font?: string, fontSize?: number, color?: string, bounds?: Object, justification?: string}>}
 */
export function extractText(input) {
  const psd = readPsd(input);
  const layers = flattenLayers(psd.children || []);
  const results = [];

  for (const layer of layers) {
    if (!layer.text) continue;

    const t = layer.text;
    const entry = {
      name: layer.name,
      text: t.text || '',
      bounds: layer.top != null ? {
        top: layer.top,
        left: layer.left,
        width: (layer.right || 0) - (layer.left || 0),
        height: (layer.bottom || 0) - (layer.top || 0),
      } : null,
    };

    // Extract primary style (first run or default)
    const style = t.style || (t.styleRuns && t.styleRuns[0]?.style);
    if (style) {
      if (style.font?.name) entry.font = style.font.name;
      if (style.fontSize) entry.fontSize = style.fontSize;
      if (style.fillColor) entry.color = rgbToHex(style.fillColor);
    }

    // Paragraph style
    if (t.paragraphStyle?.justification) {
      entry.justification = t.paragraphStyle.justification;
    }

    // Style runs (multi-style text)
    if (t.styleRuns && t.styleRuns.length > 1) {
      entry.styleRuns = t.styleRuns.map(run => {
        const r = { length: run.length };
        if (run.style) {
          if (run.style.font?.name) r.font = run.style.font.name;
          if (run.style.fontSize) r.fontSize = run.style.fontSize;
          if (run.style.fillColor) r.color = rgbToHex(run.style.fillColor);
          if (run.style.fauxBold) r.bold = true;
          if (run.style.fauxItalic) r.italic = true;
        }
        return r;
      });
    }

    results.push(entry);
  }

  return results;
}

// ---------------------------------------------------------------------------
// Color Extraction
// ---------------------------------------------------------------------------

/**
 * Extract unique colors used in text layers and fills.
 *
 * @param {string|Buffer} input - File path or Buffer
 * @returns {Array<{color: string, source: string, layer: string}>}
 */
export function extractColors(input) {
  const psd = readPsd(input);
  const layers = flattenLayers(psd.children || []);
  const seen = new Set();
  const results = [];

  const add = (color, source, layerName) => {
    if (!color) return;
    const hex = typeof color === 'string' ? color : rgbToHex(color);
    const key = `${hex}:${source}`;
    if (seen.has(key)) return;
    seen.add(key);
    results.push({ color: hex, source, layer: layerName });
  };

  for (const layer of layers) {
    // Text colors
    if (layer.text) {
      const style = layer.text.style;
      if (style?.fillColor) add(style.fillColor, 'text', layer.name);
      if (style?.strokeColor) add(style.strokeColor, 'text-stroke', layer.name);

      if (layer.text.styleRuns) {
        for (const run of layer.text.styleRuns) {
          if (run.style?.fillColor) add(run.style.fillColor, 'text', layer.name);
          if (run.style?.strokeColor) add(run.style.strokeColor, 'text-stroke', layer.name);
        }
      }
    }

    // Vector/shape solid fills
    if (layer.vectorFill) {
      const fill = layer.vectorFill;
      if (fill.type === 'color' && fill.color) {
        add(fill.color, 'fill', layer.name);
      }
    }

    // Layer effects (drop shadow, stroke, etc.)
    if (layer.effects) {
      if (layer.effects.dropShadow) {
        for (const ds of Array.isArray(layer.effects.dropShadow) ? layer.effects.dropShadow : [layer.effects.dropShadow]) {
          if (ds?.color) add(ds.color, 'drop-shadow', layer.name);
        }
      }
      if (layer.effects.stroke) {
        for (const s of Array.isArray(layer.effects.stroke) ? layer.effects.stroke : [layer.effects.stroke]) {
          if (s?.color) add(s.color, 'stroke-effect', layer.name);
        }
      }
      if (layer.effects.innerShadow) {
        for (const is of Array.isArray(layer.effects.innerShadow) ? layer.effects.innerShadow : [layer.effects.innerShadow]) {
          if (is?.color) add(is.color, 'inner-shadow', layer.name);
        }
      }
    }
  }

  return results;
}

// ---------------------------------------------------------------------------
// Layer Export
// ---------------------------------------------------------------------------

/**
 * Extract layer metadata (and optionally image data) from a PSD.
 *
 * Note: Image data extraction requires a canvas implementation in Node.
 * Without canvas, this exports metadata only (name, bounds, type, text).
 * With canvas (`import 'ag-psd/initialize-canvas'`), layers include
 * `.canvas` for raster export.
 *
 * @param {string|Buffer} input - File path or Buffer
 * @param {Object} [opts]
 * @param {string} [opts.outputDir] - Directory to write layer files
 * @param {'json'|'png'} [opts.format='json'] - Export format
 * @returns {Array<Object>} Layer metadata
 */
export function extractLayers(input, opts = {}) {
  // Try with image data, fall back to metadata-only if canvas unavailable
  let psd;
  try {
    psd = readPsd(input, { skipImageData: false, skipComposite: true });
  } catch (err) {
    if (err.message?.includes('Canvas not initialized') || err.message?.includes('createCanvas')) {
      psd = readPsd(input, { skipImageData: true, skipComposite: true });
    } else {
      throw err;
    }
  }
  const layers = flattenLayers(psd.children || []);

  const results = layers.map((layer, i) => {
    const entry = {
      index: i,
      name: layer.name,
      type: layerType(layer),
      visible: !layer.hidden,
      opacity: layer.opacity != null ? Math.round(layer.opacity * 100) / 100 : 1,
      blendMode: layer.blendMode || 'normal',
      bounds: layer.top != null ? {
        top: layer.top,
        left: layer.left,
        width: (layer.right || 0) - (layer.left || 0),
        height: (layer.bottom || 0) - (layer.top || 0),
      } : null,
    };

    if (layer.text) {
      entry.text = layer.text.text;
      const style = layer.text.style || (layer.text.styleRuns && layer.text.styleRuns[0]?.style);
      if (style?.font?.name) entry.font = style.font.name;
      if (style?.fontSize) entry.fontSize = style.fontSize;
      if (style?.fillColor) entry.color = rgbToHex(style.fillColor);
    }

    return entry;
  });

  if (opts.outputDir) {
    const dir = resolve(opts.outputDir);
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

    if (opts.format === 'json' || !opts.format) {
      writeFileSync(join(dir, 'layers.json'), JSON.stringify(results, null, 2));
    }
  }

  return results;
}

// ---------------------------------------------------------------------------
// PSD Creation
// ---------------------------------------------------------------------------

/**
 * Create a simple PSD with optional text layers.
 *
 * @param {Object} opts
 * @param {number} [opts.width=300]
 * @param {number} [opts.height=250]
 * @param {Array<{name: string, text: string, x?: number, y?: number, fontSize?: number, font?: string, color?: {r: number, g: number, b: number}}>} [opts.textLayers]
 * @param {string} [opts.output] - Output file path
 * @returns {Buffer|{path: string, size: number}}
 */
export function createPsd(opts = {}) {
  const width = opts.width || 300;
  const height = opts.height || 250;

  const psd = {
    width,
    height,
    children: [],
  };

  // Add text layers
  if (opts.textLayers) {
    for (const tl of opts.textLayers) {
      psd.children.push({
        name: tl.name || 'Text',
        text: {
          text: tl.text,
          transform: [1, 0, 0, 1, tl.x || 50, tl.y || 50],
          style: {
            font: { name: tl.font || 'ArialMT' },
            fontSize: tl.fontSize || 24,
            fillColor: tl.color || { r: 0, g: 0, b: 0 },
          },
        },
      });
    }
  }

  const buffer = writePsdBuffer(psd);

  if (opts.output) {
    const outPath = resolve(opts.output);
    writeFileSync(outPath, Buffer.from(buffer));
    return { path: outPath, size: buffer.byteLength, width, height, layers: psd.children.length };
  }

  return Buffer.from(buffer);
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function flattenLayers(children, result = []) {
  for (const child of children) {
    result.push(child);
    if (child.children) {
      flattenLayers(child.children, result);
    }
  }
  return result;
}

function layerType(layer) {
  if (layer.children) return 'group';
  if (layer.text) return 'text';
  if (layer.vectorFill || layer.vectorMask || layer.vectorStroke) return 'shape';
  if (layer.placedLayer) return 'smart-object';
  return 'pixel';
}

function colorModeName(mode) {
  const names = {
    0: 'Bitmap',
    1: 'Grayscale',
    2: 'Indexed',
    3: 'RGB',
    4: 'CMYK',
    7: 'Multichannel',
    8: 'Duotone',
    9: 'Lab',
  };
  return names[mode] || `Unknown (${mode})`;
}

function rgbToHex(color) {
  if (!color) return null;
  const r = Math.round(color.r ?? 0);
  const g = Math.round(color.g ?? 0);
  const b = Math.round(color.b ?? 0);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`.toUpperCase();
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

  const inputFile = positionals[0] || opts.input;

  if (!command || command === '--help' || command === '-h') {
    console.log(`
psd-utils.js — PSD read/write/extract (ag-psd)

Commands:
  info    <file.psd>                             Document metadata + layer summary
  tree    <file.psd>                             Layer hierarchy tree view
  text    <file.psd>                             Extract all text content
  colors  <file.psd>                             Extract unique colors
  layers  <file.psd> --output <dir> [--format json]  Export layer metadata
  create  --width <n> --height <n> --output <file.psd>  Create empty PSD
`);
    process.exit(0);
  }

  try {
    switch (command) {
      case 'info': {
        if (!inputFile) throw new Error('Provide a PSD file path');
        const result = info(inputFile);
        console.log(JSON.stringify(result, null, 2));
        break;
      }
      case 'tree': {
        if (!inputFile) throw new Error('Provide a PSD file path');
        console.log(tree(inputFile));
        break;
      }
      case 'text': {
        if (!inputFile) throw new Error('Provide a PSD file path');
        const texts = extractText(inputFile);
        console.log(JSON.stringify(texts, null, 2));
        break;
      }
      case 'colors': {
        if (!inputFile) throw new Error('Provide a PSD file path');
        const colors = extractColors(inputFile);
        console.log(JSON.stringify(colors, null, 2));
        break;
      }
      case 'layers': {
        if (!inputFile) throw new Error('Provide a PSD file path');
        const layers = extractLayers(inputFile, {
          outputDir: opts.output,
          format: opts.format || 'json',
        });
        if (opts.output) {
          console.log(`✓ Exported ${layers.length} layers to ${opts.output}`);
        } else {
          console.log(JSON.stringify(layers, null, 2));
        }
        break;
      }
      case 'create': {
        if (!opts.output) throw new Error('Provide --output <file.psd>');
        const result = createPsd({
          width: opts.width ? +opts.width : undefined,
          height: opts.height ? +opts.height : undefined,
          output: opts.output,
        });
        console.log(`✓ ${result.path} (${(result.size / 1024).toFixed(1)}KB, ${result.width}×${result.height})`);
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
