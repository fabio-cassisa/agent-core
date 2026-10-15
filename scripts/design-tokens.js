#!/usr/bin/env node
/**
 * design-tokens.js — Design token generator and converter
 *
 * Converts brand colors, spacing, and typography definitions into
 * multiple output formats: CSS custom properties, Tailwind config,
 * JSON tokens, SCSS variables, and Style Dictionary format.
 *
 * Input sources: JSON brand config, Figma export JSON, or CLI color arguments.
 *
 * Part of the Design Studio toolkit.
 *
 * Usage (ESM import):
 *   import { generateTokens, tokensToCss, tokensToTailwind, tokensToScss } from './design-tokens.js';
 *
 *   // Generate full token set from brand colors
 *   const tokens = generateTokens({
 *     colors: { primary: '#00C2B7', secondary: '#0A1628', accent: '#FF6B35' },
 *     spacing: { base: 8 },
 *     radii: { sm: 4, md: 8, lg: 16 },
 *   });
 *
 *   // Convert to CSS
 *   const css = tokensToCss(tokens);
 *
 *   // Convert to Tailwind extend config
 *   const tw = tokensToTailwind(tokens);
 *
 * Usage (CLI):
 *   node design-tokens.js generate --primary '#00C2B7' --secondary '#0A1628' --format css --output tokens.css
 *   node design-tokens.js generate --primary '#00C2B7' --secondary '#0A1628' --format tailwind --output tailwind-colors.js
 *   node design-tokens.js generate --input brand.json --format json --output tokens.json
 *   node design-tokens.js generate --input brand.json --format scss --output _tokens.scss
 *   node design-tokens.js generate --input brand.json --format all --output-dir ./tokens/
 *   node design-tokens.js convert --input figma-variables.json --format css --output tokens.css
 *   node design-tokens.js --help
 *
 * Requires: chroma-js (via existing dependencies)
 */

import chroma from 'chroma-js';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// ---------------------------------------------------------------------------
// Token generation from brand colors
// ---------------------------------------------------------------------------

/**
 * Generate a complete design token set from brand definitions.
 *
 * @param {Object} opts
 * @param {Object<string, string>} opts.colors - Named brand colors { primary: '#HEX', ... }
 * @param {Object} [opts.spacing] - Spacing config { base: 8 } (generates scale)
 * @param {Object} [opts.radii] - Border radii { sm: 4, md: 8, lg: 16 }
 * @param {Object} [opts.typography] - Typography tokens { fontFamily: { heading: 'Montserrat', body: 'Inter' } }
 * @param {number} [opts.shadeCount=10] - Number of shades per color (maps to 50-900)
 * @returns {Object} Complete token set
 */
export function generateTokens(opts) {
  const { colors = {}, spacing = {}, radii = {}, typography = {}, shadeCount = 10 } = opts;

  const tokens = {
    color: {},
    spacing: {},
    radius: {},
    typography: {},
    shadow: {},
  };

  // Color tokens with shade scales
  for (const [name, hex] of Object.entries(colors)) {
    const c = chroma(hex);
    tokens.color[name] = { base: c.hex() };

    // Generate shade scale (50, 100, 200, ..., 900)
    const shadeLabels = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'];
    const lightScale = chroma.scale(['#ffffff', c.hex(), '#000000']).mode('lab').colors(shadeCount + 2);

    // Map to standard labels (skip first white and last black)
    for (let i = 0; i < shadeLabels.length; i++) {
      const idx = Math.round((i / (shadeLabels.length - 1)) * (lightScale.length - 1));
      tokens.color[name][shadeLabels[i]] = chroma(lightScale[idx]).hex();
    }
  }

  // Spacing scale
  const base = spacing.base || 8;
  const spacingScale = {
    '0': 0,
    'px': 1,
    '0.5': base * 0.5,
    '1': base,
    '1.5': base * 1.5,
    '2': base * 2,
    '3': base * 3,
    '4': base * 4,
    '5': base * 5,
    '6': base * 6,
    '8': base * 8,
    '10': base * 10,
    '12': base * 12,
    '16': base * 16,
    '20': base * 20,
    '24': base * 24,
  };
  tokens.spacing = { ...spacingScale, ...spacing };
  delete tokens.spacing.base;

  // Border radii
  tokens.radius = {
    none: 0,
    sm: 4,
    md: 8,
    lg: 16,
    xl: 24,
    full: 9999,
    ...radii,
  };

  // Typography
  if (typography.fontFamily) {
    tokens.typography.fontFamily = typography.fontFamily;
  }
  if (typography.fontSize) {
    tokens.typography.fontSize = typography.fontSize;
  } else {
    // Default type scale (major third)
    tokens.typography.fontSize = {
      xs: 12,
      sm: 14,
      base: 16,
      lg: 18,
      xl: 20,
      '2xl': 24,
      '3xl': 30,
      '4xl': 36,
      '5xl': 48,
    };
  }

  // Shadow tokens (derived from dominant color)
  const shadowBase = Object.values(colors)[0] || '#000000';
  const shadowColor = chroma(shadowBase).alpha(0.1).css();
  const shadowColorMd = chroma(shadowBase).alpha(0.15).css();
  const shadowColorLg = chroma(shadowBase).alpha(0.2).css();

  tokens.shadow = {
    sm: `0 1px 2px ${shadowColor}`,
    md: `0 4px 6px ${shadowColorMd}`,
    lg: `0 10px 15px ${shadowColorLg}`,
    xl: `0 20px 25px ${shadowColorLg}`,
  };

  return tokens;
}

// ---------------------------------------------------------------------------
// Format converters
// ---------------------------------------------------------------------------

/**
 * Convert tokens to CSS custom properties.
 * @param {Object} tokens
 * @param {string} [prefix=''] - Variable prefix (e.g., 'ds')
 * @returns {string}
 */
export function tokensToCss(tokens, prefix = '') {
  const pfx = prefix ? `--${prefix}-` : '--';
  const lines = [':root {'];

  // Colors
  if (tokens.color) {
    lines.push('  /* Colors */');
    for (const [name, shades] of Object.entries(tokens.color)) {
      if (typeof shades === 'string') {
        lines.push(`  ${pfx}color-${name}: ${shades};`);
      } else {
        for (const [shade, val] of Object.entries(shades)) {
          if (shade === 'base') {
            lines.push(`  ${pfx}color-${name}: ${val};`);
          } else {
            lines.push(`  ${pfx}color-${name}-${shade}: ${val};`);
          }
        }
      }
      lines.push('');
    }
  }

  // Spacing
  if (tokens.spacing) {
    lines.push('  /* Spacing */');
    for (const [key, val] of Object.entries(tokens.spacing)) {
      const unit = typeof val === 'number' ? `${val}px` : val;
      lines.push(`  ${pfx}spacing-${key}: ${unit};`);
    }
    lines.push('');
  }

  // Radii
  if (tokens.radius) {
    lines.push('  /* Border Radius */');
    for (const [key, val] of Object.entries(tokens.radius)) {
      const unit = typeof val === 'number' ? `${val}px` : val;
      lines.push(`  ${pfx}radius-${key}: ${unit};`);
    }
    lines.push('');
  }

  // Typography
  if (tokens.typography?.fontFamily) {
    lines.push('  /* Typography - Font Families */');
    for (const [key, val] of Object.entries(tokens.typography.fontFamily)) {
      lines.push(`  ${pfx}font-${key}: '${val}', system-ui, sans-serif;`);
    }
    lines.push('');
  }
  if (tokens.typography?.fontSize) {
    lines.push('  /* Typography - Font Sizes */');
    for (const [key, val] of Object.entries(tokens.typography.fontSize)) {
      const unit = typeof val === 'number' ? `${val}px` : val;
      lines.push(`  ${pfx}text-${key}: ${unit};`);
    }
    lines.push('');
  }

  // Shadows
  if (tokens.shadow) {
    lines.push('  /* Shadows */');
    for (const [key, val] of Object.entries(tokens.shadow)) {
      lines.push(`  ${pfx}shadow-${key}: ${val};`);
    }
    lines.push('');
  }

  lines.push('}');
  return lines.join('\n');
}

/**
 * Convert tokens to Tailwind CSS extend configuration.
 * @param {Object} tokens
 * @returns {string} JavaScript module string
 */
export function tokensToTailwind(tokens) {
  const config = { colors: {}, spacing: {}, borderRadius: {}, fontFamily: {}, fontSize: {}, boxShadow: {} };

  // Colors
  if (tokens.color) {
    for (const [name, shades] of Object.entries(tokens.color)) {
      if (typeof shades === 'string') {
        config.colors[name] = shades;
      } else {
        config.colors[name] = {};
        for (const [shade, val] of Object.entries(shades)) {
          if (shade === 'base') {
            config.colors[name].DEFAULT = val;
          } else {
            config.colors[name][shade] = val;
          }
        }
      }
    }
  }

  // Spacing
  if (tokens.spacing) {
    for (const [key, val] of Object.entries(tokens.spacing)) {
      config.spacing[key] = typeof val === 'number' ? `${val}px` : String(val);
    }
  }

  // Radii
  if (tokens.radius) {
    for (const [key, val] of Object.entries(tokens.radius)) {
      config.borderRadius[key] = typeof val === 'number' ? `${val}px` : String(val);
    }
  }

  // Typography
  if (tokens.typography?.fontFamily) {
    for (const [key, val] of Object.entries(tokens.typography.fontFamily)) {
      config.fontFamily[key] = [`'${val}'`, 'system-ui', 'sans-serif'];
    }
  }
  if (tokens.typography?.fontSize) {
    for (const [key, val] of Object.entries(tokens.typography.fontSize)) {
      config.fontSize[key] = typeof val === 'number' ? `${val}px` : String(val);
    }
  }

  // Shadows
  if (tokens.shadow) {
    config.boxShadow = { ...tokens.shadow };
  }

  // Clean up empty keys
  for (const key of Object.keys(config)) {
    if (Object.keys(config[key]).length === 0) delete config[key];
  }

  return `/** Design tokens — generated by Design Studio toolkit */\nexport default ${JSON.stringify(config, null, 2)};\n`;
}

/**
 * Convert tokens to SCSS variables.
 * @param {Object} tokens
 * @param {string} [prefix=''] - Variable prefix
 * @returns {string}
 */
export function tokensToScss(tokens, prefix = '') {
  const pfx = prefix ? `$${prefix}-` : '$';
  const lines = ['// Design tokens — generated by Design Studio toolkit', ''];

  if (tokens.color) {
    lines.push('// Colors');
    for (const [name, shades] of Object.entries(tokens.color)) {
      if (typeof shades === 'string') {
        lines.push(`${pfx}color-${name}: ${shades};`);
      } else {
        for (const [shade, val] of Object.entries(shades)) {
          if (shade === 'base') {
            lines.push(`${pfx}color-${name}: ${val};`);
          } else {
            lines.push(`${pfx}color-${name}-${shade}: ${val};`);
          }
        }
      }
      lines.push('');
    }
  }

  if (tokens.spacing) {
    lines.push('// Spacing');
    for (const [key, val] of Object.entries(tokens.spacing)) {
      const unit = typeof val === 'number' ? `${val}px` : val;
      lines.push(`${pfx}spacing-${key}: ${unit};`);
    }
    lines.push('');
  }

  if (tokens.radius) {
    lines.push('// Border Radius');
    for (const [key, val] of Object.entries(tokens.radius)) {
      const unit = typeof val === 'number' ? `${val}px` : val;
      lines.push(`${pfx}radius-${key}: ${unit};`);
    }
    lines.push('');
  }

  if (tokens.typography?.fontFamily) {
    lines.push('// Font Families');
    for (const [key, val] of Object.entries(tokens.typography.fontFamily)) {
      lines.push(`${pfx}font-${key}: '${val}', system-ui, sans-serif;`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

/**
 * Convert Figma-exported variable JSON to our token format.
 * Handles output from Figma's "Export variables" or figma-tokens plugin.
 *
 * @param {Object} figmaData - Raw Figma variable export
 * @returns {Object} Token set in our standard format
 */
export function convertFigmaTokens(figmaData) {
  const tokens = { color: {}, spacing: {}, radius: {}, typography: {} };

  // Handle Figma Variables export format (collections → modes → variables)
  if (figmaData.collections || figmaData.variableCollections) {
    const collections = figmaData.collections || Object.values(figmaData.variableCollections || {});
    const variables = figmaData.variables || {};

    for (const variable of Object.values(variables)) {
      const name = variable.name?.replace(/\//g, '-').toLowerCase() || 'unknown';
      const type = variable.resolvedType || variable.type;

      // Get first mode value
      const values = variable.valuesByMode || {};
      const firstModeVal = Object.values(values)[0];

      if (type === 'COLOR' && firstModeVal) {
        const { r, g, b, a } = firstModeVal;
        const hex = chroma(r * 255, g * 255, b * 255).hex();
        tokens.color[name] = hex;
      } else if (type === 'FLOAT' && firstModeVal != null) {
        // Guess category from name
        if (name.includes('radius') || name.includes('corner')) {
          tokens.radius[name] = firstModeVal;
        } else if (name.includes('space') || name.includes('gap') || name.includes('padding') || name.includes('margin')) {
          tokens.spacing[name] = firstModeVal;
        } else if (name.includes('size') || name.includes('font')) {
          if (!tokens.typography.fontSize) tokens.typography.fontSize = {};
          tokens.typography.fontSize[name] = firstModeVal;
        }
      }
    }
  }

  // Handle Figma Tokens plugin format (flat key-value)
  if (figmaData.global || figmaData.color || figmaData.spacing) {
    const src = figmaData.global || figmaData;
    for (const [key, val] of Object.entries(src)) {
      if (val?.type === 'color') {
        tokens.color[key] = val.value;
      } else if (val?.type === 'spacing') {
        tokens.spacing[key] = parseFloat(val.value);
      } else if (val?.type === 'borderRadius') {
        tokens.radius[key] = parseFloat(val.value);
      } else if (val?.type === 'fontFamilies') {
        if (!tokens.typography.fontFamily) tokens.typography.fontFamily = {};
        tokens.typography.fontFamily[key] = val.value;
      } else if (val?.type === 'fontSizes') {
        if (!tokens.typography.fontSize) tokens.typography.fontSize = {};
        tokens.typography.fontSize[key] = parseFloat(val.value);
      }
    }
  }

  return tokens;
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
design-tokens.js — Design token generator and converter

Commands:
  generate  Generate tokens from brand colors (CLI args or JSON input)
  convert   Convert Figma variable export to design tokens

Options:
  --primary <hex>       Primary brand color
  --secondary <hex>     Secondary brand color
  --accent <hex>        Accent color
  --<name> <hex>        Any named color
  --input <file>        JSON input (brand config or Figma export)
  --format <type>       Output format: css, tailwind, scss, json, all (default: css)
  --output <file>       Output file path
  --output-dir <dir>    Output directory (for --format all)
  --prefix <str>        Variable prefix (e.g., 'ds' -> '--ds-color-primary')
  --help, -h            Show this help

Examples:
  node design-tokens.js generate --primary '#00C2B7' --secondary '#0A1628' --format css --output tokens.css
  node design-tokens.js generate --primary '#00C2B7' --secondary '#0A1628' --format tailwind --output tailwind-extend.js
  node design-tokens.js generate --input brand.json --format all --output-dir ./tokens/
  node design-tokens.js convert --input figma-variables.json --format css --output tokens.css

Brand JSON format:
  {
    "colors": { "primary": "#00C2B7", "secondary": "#0A1628" },
    "spacing": { "base": 8 },
    "radii": { "sm": 4, "md": 8, "lg": 16 },
    "typography": { "fontFamily": { "heading": "Montserrat", "body": "Inter" } }
  }
`.trim());
    process.exit(0);
  }

  const getArg = (name) => {
    const idx = args.indexOf(name);
    return idx !== -1 && idx + 1 < args.length ? args[idx + 1] : null;
  };

  try {
    const format = getArg('--format') || 'css';
    const output = getArg('--output');
    const outputDir = getArg('--output-dir');
    const prefix = getArg('--prefix') || '';
    const input = getArg('--input');
    let tokens;

    if (command === 'convert') {
      if (!input) {
        console.error('Error: --input is required for convert');
        process.exit(1);
      }
      const figmaData = JSON.parse(readFileSync(resolve(input), 'utf8'));
      tokens = convertFigmaTokens(figmaData);
    } else if (command === 'generate') {
      let config = {};

      if (input) {
        config = JSON.parse(readFileSync(resolve(input), 'utf8'));
      }

      // CLI color overrides
      const meta = new Set(['input', 'output', 'output-dir', 'format', 'prefix', 'help']);
      const colors = config.colors || {};
      for (let i = 1; i < args.length; i++) {
        if (args[i].startsWith('--') && i + 1 < args.length) {
          const key = args[i].slice(2);
          if (!meta.has(key) && args[i + 1].startsWith('#')) {
            colors[key] = args[i + 1];
            i++;
          }
        }
      }

      if (Object.keys(colors).length === 0) {
        console.error('Error: provide at least one color (--primary, --secondary, etc.) or --input file');
        process.exit(1);
      }

      tokens = generateTokens({
        colors,
        spacing: config.spacing,
        radii: config.radii,
        typography: config.typography,
      });
    } else {
      console.error(`Unknown command: ${command}. Use --help for usage.`);
      process.exit(1);
    }

    // Output
    if (format === 'all') {
      const dir = outputDir || '.';
      if (!existsSync(resolve(dir))) mkdirSync(resolve(dir), { recursive: true });

      writeFileSync(join(resolve(dir), 'tokens.css'), tokensToCss(tokens, prefix));
      writeFileSync(join(resolve(dir), 'tokens.scss'), tokensToScss(tokens, prefix));
      writeFileSync(join(resolve(dir), 'tokens.json'), JSON.stringify(tokens, null, 2));
      writeFileSync(join(resolve(dir), 'tailwind-extend.js'), tokensToTailwind(tokens));
      console.log(`All formats written to ${resolve(dir)}/`);
      console.log('  tokens.css, tokens.scss, tokens.json, tailwind-extend.js');
    } else {
      let content;
      switch (format) {
        case 'css':
          content = tokensToCss(tokens, prefix);
          break;
        case 'tailwind':
          content = tokensToTailwind(tokens);
          break;
        case 'scss':
          content = tokensToScss(tokens, prefix);
          break;
        case 'json':
          content = JSON.stringify(tokens, null, 2);
          break;
        default:
          console.error(`Unknown format: ${format}. Use css, tailwind, scss, json, or all.`);
          process.exit(1);
      }

      if (output) {
        writeFileSync(resolve(output), content, 'utf8');
        console.log(`Tokens written to ${output} (${format})`);
      } else {
        console.log(content);
      }
    }
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
