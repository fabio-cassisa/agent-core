#!/usr/bin/env node
/**
 * color-utils.js — Color science utilities
 *
 * Palette generation, WCAG contrast checking, color conversion,
 * harmony algorithms, and brand color validation.
 *
 * Part of the Design Studio toolkit.
 *
 * Usage (ESM import):
 *   import { contrast, wcag, palette, harmonize, parse, toHex, toRgb, toHsl, mix, scale } from './color-utils.js';
 *
 *   // Check WCAG contrast between text and background
 *   const result = wcag('#FFFFFF', '#0A1628');  // { ratio: 17.4, aa: true, aaa: true, aaLarge: true, aaaLarge: true }
 *
 *   // Generate a 5-color palette from a base color
 *   const colors = palette('#00C2B7', 5);  // ['#00C2B7', '#00A89E', '#008F86', ...]
 *
 *   // Get complementary/analogous/triadic harmonies
 *   const harm = harmonize('#00C2B7', 'complementary');  // ['#00C2B7', '#C20B00']
 *
 * Usage (CLI):
 *   node color-utils.js contrast #FFFFFF #0A1628
 *   node color-utils.js wcag #FFFFFF #0A1628
 *   node color-utils.js palette #00C2B7 --count 5
 *   node color-utils.js harmonize #00C2B7 --type complementary
 *   node color-utils.js convert #00C2B7 --to rgb
 *   node color-utils.js mix #FF0000 #0000FF --ratio 0.5
 *   node color-utils.js scale #00C2B7 #0A1628 --steps 5
 *
 * Requires: chroma-js (npm install chroma-js)
 */

import chroma from 'chroma-js';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// ---------------------------------------------------------------------------
// Parsing & Conversion
// ---------------------------------------------------------------------------

/**
 * Parse any color string into a chroma object.
 * Accepts: hex (#00C2B7), rgb(0,194,183), hsl(176,100%,38%), named colors, etc.
 *
 * @param {string} color
 * @returns {import('chroma-js').Color}
 */
export function parse(color) {
  return chroma(color);
}

/**
 * Convert a color to hex string.
 * @param {string} color
 * @returns {string} e.g. '#00c2b7'
 */
export function toHex(color) {
  return chroma(color).hex();
}

/**
 * Convert a color to RGB object.
 * @param {string} color
 * @returns {{r: number, g: number, b: number, a: number}}
 */
export function toRgb(color) {
  const [r, g, b, a] = chroma(color).rgba();
  return { r, g, b, a };
}

/**
 * Convert a color to HSL object.
 * @param {string} color
 * @returns {{h: number, s: number, l: number}}
 */
export function toHsl(color) {
  const [h, s, l] = chroma(color).hsl();
  return { h: h || 0, s: +(s * 100).toFixed(1), l: +(l * 100).toFixed(1) };
}

/**
 * Convert a color to CSS string in any format.
 * @param {string} color
 * @param {'hex'|'rgb'|'hsl'|'lab'|'lch'} [format='hex']
 * @returns {string}
 */
export function toCss(color, format = 'hex') {
  const c = chroma(color);
  switch (format) {
    case 'hex': return c.hex();
    case 'rgb': return c.css();
    case 'hsl': return c.css('hsl');
    case 'lab': return `lab(${c.lab().map(v => v.toFixed(1)).join(', ')})`;
    case 'lch': return `lch(${c.lch().map(v => v.toFixed(1)).join(', ')})`;
    default: return c.hex();
  }
}

// ---------------------------------------------------------------------------
// Contrast & Accessibility
// ---------------------------------------------------------------------------

/**
 * Calculate contrast ratio between two colors (WCAG formula).
 *
 * @param {string} fg - Foreground color
 * @param {string} bg - Background color
 * @returns {number} Contrast ratio (1-21)
 */
export function contrast(fg, bg) {
  return +chroma.contrast(fg, bg).toFixed(2);
}

/**
 * Full WCAG accessibility check between two colors.
 *
 * @param {string} fg - Foreground (text) color
 * @param {string} bg - Background color
 * @returns {{ratio: number, aa: boolean, aaa: boolean, aaLarge: boolean, aaaLarge: boolean, level: string}}
 */
export function wcag(fg, bg) {
  const ratio = chroma.contrast(fg, bg);
  const result = {
    ratio: +ratio.toFixed(2),
    aa: ratio >= 4.5,       // Normal text
    aaa: ratio >= 7,        // Enhanced normal text
    aaLarge: ratio >= 3,    // Large text (18pt+ or 14pt+ bold)
    aaaLarge: ratio >= 4.5, // Enhanced large text
  };

  if (result.aaa) result.level = 'AAA';
  else if (result.aa) result.level = 'AA';
  else if (result.aaLarge) result.level = 'AA-Large';
  else result.level = 'FAIL';

  return result;
}

/**
 * Suggest the best text color (black or white) for a given background.
 *
 * @param {string} bg - Background color
 * @returns {string} '#000000' or '#ffffff'
 */
export function textColor(bg) {
  return chroma(bg).luminance() > 0.179 ? '#000000' : '#ffffff';
}

// ---------------------------------------------------------------------------
// Palette & Harmony
// ---------------------------------------------------------------------------

/**
 * Generate a palette of colors from a base color.
 * Creates shades from light to dark through the base color.
 *
 * @param {string} base  - Base color
 * @param {number} [count=5] - Number of colors to generate
 * @param {'lab'|'lch'|'hsl'|'rgb'} [mode='lab'] - Color interpolation space
 * @returns {string[]} Array of hex colors
 */
export function palette(base, count = 5, mode = 'lab') {
  const light = chroma(base).brighten(2);
  const dark = chroma(base).darken(2);
  return chroma.scale([light, base, dark]).mode(mode).colors(count);
}

/**
 * Generate a color scale between two colors.
 *
 * @param {string} from
 * @param {string} to
 * @param {number} [steps=5]
 * @param {'lab'|'lch'|'hsl'|'rgb'} [mode='lab']
 * @returns {string[]} Array of hex colors
 */
export function scale(from, to, steps = 5, mode = 'lab') {
  return chroma.scale([from, to]).mode(mode).colors(steps);
}

/**
 * Mix two colors together.
 *
 * @param {string} color1
 * @param {string} color2
 * @param {number} [ratio=0.5] - 0 = color1, 1 = color2
 * @param {'lab'|'lch'|'hsl'|'rgb'} [mode='lab']
 * @returns {string} Hex color
 */
export function mix(color1, color2, ratio = 0.5, mode = 'lab') {
  return chroma.mix(color1, color2, ratio, mode).hex();
}

/**
 * Generate color harmonies from a base color.
 *
 * @param {string} base
 * @param {'complementary'|'analogous'|'triadic'|'split-complementary'|'tetradic'|'monochromatic'} [type='complementary']
 * @returns {string[]} Array of hex colors
 */
export function harmonize(base, type = 'complementary') {
  const c = chroma(base);
  const [h, s, l] = c.hsl();
  const hue = h || 0;

  switch (type) {
    case 'complementary':
      return [c.hex(), chroma.hsl((hue + 180) % 360, s, l).hex()];
    case 'analogous':
      return [
        chroma.hsl((hue - 30 + 360) % 360, s, l).hex(),
        c.hex(),
        chroma.hsl((hue + 30) % 360, s, l).hex(),
      ];
    case 'triadic':
      return [
        c.hex(),
        chroma.hsl((hue + 120) % 360, s, l).hex(),
        chroma.hsl((hue + 240) % 360, s, l).hex(),
      ];
    case 'split-complementary':
      return [
        c.hex(),
        chroma.hsl((hue + 150) % 360, s, l).hex(),
        chroma.hsl((hue + 210) % 360, s, l).hex(),
      ];
    case 'tetradic':
      return [
        c.hex(),
        chroma.hsl((hue + 90) % 360, s, l).hex(),
        chroma.hsl((hue + 180) % 360, s, l).hex(),
        chroma.hsl((hue + 270) % 360, s, l).hex(),
      ];
    case 'monochromatic':
      return palette(base, 5);
    default:
      return [c.hex()];
  }
}

/**
 * Check if a set of colors meets brand consistency requirements.
 * Validates that colors have sufficient contrast between each other
 * and that primary/secondary/accent relationships are coherent.
 *
 * @param {string[]} colors - Array of brand colors [primary, secondary, accent?, ...]
 * @returns {{valid: boolean, issues: string[], pairs: Array<{a: string, b: string, ratio: number, ok: boolean}>}}
 */
export function validateBrandColors(colors) {
  const issues = [];
  const pairs = [];

  for (let i = 0; i < colors.length; i++) {
    for (let j = i + 1; j < colors.length; j++) {
      const ratio = contrast(colors[i], colors[j]);
      const ok = ratio >= 3; // Minimum distinguishability
      pairs.push({ a: colors[i], b: colors[j], ratio, ok });
      if (!ok) {
        issues.push(`${colors[i]} vs ${colors[j]}: ratio ${ratio} < 3.0 (too similar)`);
      }
    }
  }

  // Check if at least one pair has good text contrast
  const hasTextContrast = pairs.some(p => p.ratio >= 4.5);
  if (!hasTextContrast && colors.length >= 2) {
    issues.push('No color pair achieves AA text contrast (4.5:1). Consider adding a dark/light color.');
  }

  return { valid: issues.length === 0, issues, pairs };
}

// ---------------------------------------------------------------------------
// CSS/Token Generation
// ---------------------------------------------------------------------------

/**
 * Generate CSS custom properties from a color palette.
 *
 * @param {Object<string, string>} tokens - e.g. { primary: '#00C2B7', secondary: '#0A1628' }
 * @param {string} [prefix='color'] - CSS variable prefix
 * @returns {string} CSS custom properties block
 */
export function toCssVars(tokens, prefix = 'color') {
  const lines = Object.entries(tokens).map(([name, value]) => {
    const hex = toHex(value);
    const { r, g, b } = toRgb(value);
    return `  --${prefix}-${name}: ${hex};\n  --${prefix}-${name}-rgb: ${r}, ${g}, ${b};`;
  });
  return `:root {\n${lines.join('\n')}\n}`;
}

/**
 * Generate a full design token object from brand colors.
 *
 * @param {Object} brand - { primary, secondary, accent?, background?, text? }
 * @returns {Object} Full token set with shades, contrast info, CSS vars
 */
export function generateTokens(brand) {
  const tokens = {};

  for (const [name, color] of Object.entries(brand)) {
    const shades = palette(color, 9, 'lab');
    tokens[name] = {
      base: toHex(color),
      shades: {
        50: shades[0],
        100: shades[1],
        200: shades[2],
        300: shades[3],
        400: shades[4],  // base is approximately here
        500: shades[4],
        600: shades[5],
        700: shades[6],
        800: shades[7],
        900: shades[8],
      },
      textColor: textColor(color),
      rgb: toRgb(color),
      hsl: toHsl(color),
    };
  }

  // Add contrast matrix
  const names = Object.keys(brand);
  tokens._contrast = {};
  for (const a of names) {
    for (const b of names) {
      if (a !== b) {
        tokens._contrast[`${a}-${b}`] = contrast(brand[a], brand[b]);
      }
    }
  }

  return tokens;
}

// ---------------------------------------------------------------------------
// CLI mode
// ---------------------------------------------------------------------------

const isMain = process.argv[1] &&
  resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));

if (isMain) {
  const [command, ...rest] = process.argv.slice(2);
  const opts = {};
  const positional = [];

  for (let i = 0; i < rest.length; i++) {
    if (rest[i]?.startsWith('--')) {
      const key = rest[i].replace(/^--/, '');
      if (rest[i + 1] !== undefined && !rest[i + 1].startsWith('--')) {
        opts[key] = rest[i + 1];
        i++;
      }
    } else {
      positional.push(rest[i]);
    }
  }

  if (!command || command === '--help' || command === '-h') {
    console.log(`
color-utils.js — Color science utilities

Commands:
  contrast  <fg> <bg>                          Contrast ratio between two colors
  wcag      <fg> <bg>                          Full WCAG accessibility check
  palette   <base> [--count 5] [--mode lab]    Generate color palette
  harmonize <base> [--type complementary]      Color harmonies
  convert   <color> [--to hex|rgb|hsl|lab]     Convert color format
  mix       <color1> <color2> [--ratio 0.5]    Mix two colors
  scale     <from> <to> [--steps 5]            Color scale between two colors
  text      <bg>                               Best text color for background
  validate  <color1> <color2> [<color3> ...]   Validate brand color set
  tokens    <primary> <secondary> [<accent>]   Generate design tokens

Color formats: hex (#00C2B7), rgb(0,194,183), hsl(176,100%,38%), named (teal)
`);
    process.exit(0);
  }

  try {
    switch (command) {
      case 'contrast':
        console.log(contrast(positional[0], positional[1]));
        break;
      case 'wcag':
        console.log(JSON.stringify(wcag(positional[0], positional[1]), null, 2));
        break;
      case 'palette':
        console.log(palette(positional[0], +(opts.count || 5), opts.mode).join('\n'));
        break;
      case 'harmonize':
        console.log(harmonize(positional[0], opts.type).join('\n'));
        break;
      case 'convert':
        console.log(toCss(positional[0], opts.to || 'hex'));
        break;
      case 'mix':
        console.log(mix(positional[0], positional[1], +(opts.ratio || 0.5)));
        break;
      case 'scale':
        console.log(scale(positional[0], positional[1], +(opts.steps || 5)).join('\n'));
        break;
      case 'text':
        console.log(textColor(positional[0]));
        break;
      case 'validate':
        console.log(JSON.stringify(validateBrandColors(positional), null, 2));
        break;
      case 'tokens':
        const brand = { primary: positional[0], secondary: positional[1] };
        if (positional[2]) brand.accent = positional[2];
        console.log(JSON.stringify(generateTokens(brand), null, 2));
        break;
      default:
        console.error(`Unknown command: ${command}. Use --help for usage.`);
        process.exit(1);
    }
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
