#!/usr/bin/env node
/**
 * brand-audit.js — Brand color audit and token generator
 *
 * Takes brand colors (from any source) and produces a comprehensive report:
 * WCAG contrast matrix, accessibility grades, design tokens (shades 50-900),
 * CSS custom properties, and actionable recommendations.
 *
 * Part of the Design Studio toolkit.
 *
 * Usage (CLI):
 *   # From named colors
 *   node brand-audit.js --primary '#00C2B7' --secondary '#0A1628' --accent '#FF6B35'
 *
 *   # From a JSON file (e.g., extracted from Figma)
 *   node brand-audit.js --input brand-colors.json
 *
 *   # Output formats
 *   node brand-audit.js --primary '#00C2B7' --secondary '#0A1628' --format json --output brand-tokens.json
 *   node brand-audit.js --primary '#00C2B7' --secondary '#0A1628' --format css --output brand-tokens.css
 *   node brand-audit.js --primary '#00C2B7' --secondary '#0A1628' --format report  (default, human-readable)
 *
 * Usage (ESM import):
 *   import { auditBrand } from './brand-audit.js';
 *   const report = auditBrand({ primary: '#00C2B7', secondary: '#0A1628', accent: '#FF6B35' });
 *
 * Requires: chroma-js (via color-utils.js)
 */

import {
  toHex, toRgb, toHsl, toCss,
  contrast, wcag, textColor,
  palette, harmonize, validateBrandColors,
  toCssVars, generateTokens,
} from './color-utils.js';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// ---------------------------------------------------------------------------
// Core audit function
// ---------------------------------------------------------------------------

/**
 * Run a comprehensive brand color audit.
 *
 * @param {Object<string, string>} colors - Named brand colors, e.g. { primary: '#00C2B7', secondary: '#0A1628' }
 * @returns {Object} Full audit report
 */
export function auditBrand(colors) {
  const names = Object.keys(colors);
  const hexColors = {};
  for (const [name, color] of Object.entries(colors)) {
    hexColors[name] = toHex(color);
  }

  // 1. Color info
  const colorInfo = {};
  for (const [name, color] of Object.entries(hexColors)) {
    colorInfo[name] = {
      hex: color,
      rgb: toRgb(color),
      hsl: toHsl(color),
      css: toCss(color, 'rgb'),
      bestTextColor: textColor(color),
    };
  }

  // 2. Contrast matrix (every pair)
  const contrastMatrix = {};
  const wcagResults = {};
  for (const a of names) {
    contrastMatrix[a] = {};
    wcagResults[a] = {};
    for (const b of names) {
      if (a !== b) {
        contrastMatrix[a][b] = contrast(hexColors[a], hexColors[b]);
        wcagResults[a][b] = wcag(hexColors[a], hexColors[b]);
      }
    }
    // Also check against pure white and black
    contrastMatrix[a]['#FFFFFF'] = contrast(hexColors[a], '#FFFFFF');
    contrastMatrix[a]['#000000'] = contrast(hexColors[a], '#000000');
    wcagResults[a]['#FFFFFF'] = wcag(hexColors[a], '#FFFFFF');
    wcagResults[a]['#000000'] = wcag(hexColors[a], '#000000');
  }

  // 3. Brand validation
  const validation = validateBrandColors(Object.values(hexColors));

  // 4. Accessibility summary
  const accessibilityIssues = [];
  const accessibilityPasses = [];

  for (const a of names) {
    for (const b of names) {
      if (a >= b) continue; // avoid duplicates
      const result = wcagResults[a][b];
      const pair = `${a} (${hexColors[a]}) on ${b} (${hexColors[b]})`;
      if (result.aaa) {
        accessibilityPasses.push({ pair, level: 'AAA', ratio: result.ratio });
      } else if (result.aa) {
        accessibilityPasses.push({ pair, level: 'AA', ratio: result.ratio });
      } else if (result.aaLarge) {
        accessibilityPasses.push({ pair, level: 'AA-Large only', ratio: result.ratio });
      } else {
        accessibilityIssues.push({ pair, level: 'FAIL', ratio: result.ratio });
      }
    }
  }

  // 5. Recommendations
  const recommendations = [];
  if (accessibilityIssues.length > 0) {
    recommendations.push('Some color pairs fail WCAG contrast. Avoid using these as text/background combinations.');
  }
  if (!validation.valid) {
    for (const issue of validation.issues) {
      recommendations.push(issue);
    }
  }
  // Check if any color works as text on every other color
  for (const a of names) {
    let worksOnAll = true;
    for (const b of names) {
      if (a === b) continue;
      if (contrastMatrix[a][b] < 4.5) { worksOnAll = false; break; }
    }
    if (worksOnAll && names.length > 1) {
      recommendations.push(`"${a}" (${hexColors[a]}) works as text on all other brand colors (AA+).`);
    }
  }

  // 6. Design tokens
  const tokens = generateTokens(hexColors);

  // 7. CSS custom properties
  const cssVars = toCssVars(hexColors, 'brand');

  // 8. Suggested harmonies (from primary)
  const primaryName = names[0];
  const suggestedHarmonies = {
    complementary: harmonize(hexColors[primaryName], 'complementary'),
    analogous: harmonize(hexColors[primaryName], 'analogous'),
    triadic: harmonize(hexColors[primaryName], 'triadic'),
  };

  return {
    colors: colorInfo,
    contrastMatrix,
    wcag: wcagResults,
    validation,
    accessibility: {
      passes: accessibilityPasses,
      issues: accessibilityIssues,
    },
    recommendations,
    tokens,
    cssVars,
    suggestedHarmonies,
  };
}

// ---------------------------------------------------------------------------
// Output formatters
// ---------------------------------------------------------------------------

function formatReport(report) {
  const lines = [];
  const hr = '─'.repeat(60);

  lines.push('');
  lines.push('╔══════════════════════════════════════════════╗');
  lines.push('║         BRAND COLOR AUDIT REPORT            ║');
  lines.push('╚══════════════════════════════════════════════╝');
  lines.push('');

  // Colors
  lines.push(`${hr}`);
  lines.push('BRAND COLORS');
  lines.push(`${hr}`);
  for (const [name, info] of Object.entries(report.colors)) {
    const textBg = info.bestTextColor === '#000000' ? 'dark text' : 'light text';
    lines.push(`  ${name.padEnd(12)} ${info.hex}  (${info.css})  → ${textBg}`);
  }
  lines.push('');

  // Contrast matrix
  lines.push(`${hr}`);
  lines.push('CONTRAST MATRIX');
  lines.push(`${hr}`);
  const names = Object.keys(report.colors);
  for (const a of names) {
    for (const b of [...names.filter(n => n !== a), '#FFFFFF', '#000000']) {
      const ratio = report.contrastMatrix[a]?.[b];
      if (ratio === undefined) continue;
      const wcagResult = report.wcag[a]?.[b];
      const level = wcagResult?.level || '?';
      const marker = level === 'AAA' ? '✓✓✓' : level === 'AA' ? '✓✓ ' : level === 'AA-Large' ? '✓  ' : '✗  ';
      lines.push(`  ${marker} ${a} on ${b.padEnd(12)} → ${ratio.toFixed(2).padStart(5)}:1  (${level})`);
    }
  }
  lines.push('');

  // Accessibility summary
  lines.push(`${hr}`);
  lines.push('ACCESSIBILITY');
  lines.push(`${hr}`);
  if (report.accessibility.passes.length > 0) {
    lines.push('  Passing pairs:');
    for (const p of report.accessibility.passes) {
      lines.push(`    ✓ ${p.pair} — ${p.level} (${p.ratio}:1)`);
    }
  }
  if (report.accessibility.issues.length > 0) {
    lines.push('  Failing pairs:');
    for (const i of report.accessibility.issues) {
      lines.push(`    ✗ ${i.pair} — ratio ${i.ratio}:1 (need 4.5:1 for AA)`);
    }
  }
  lines.push('');

  // Recommendations
  if (report.recommendations.length > 0) {
    lines.push(`${hr}`);
    lines.push('RECOMMENDATIONS');
    lines.push(`${hr}`);
    for (const rec of report.recommendations) {
      lines.push(`  → ${rec}`);
    }
    lines.push('');
  }

  // Suggested harmonies
  lines.push(`${hr}`);
  lines.push('SUGGESTED HARMONIES (from primary)');
  lines.push(`${hr}`);
  for (const [type, colors] of Object.entries(report.suggestedHarmonies)) {
    lines.push(`  ${type.padEnd(16)} ${colors.join('  ')}`);
  }
  lines.push('');

  // CSS vars
  lines.push(`${hr}`);
  lines.push('CSS CUSTOM PROPERTIES');
  lines.push(`${hr}`);
  lines.push(report.cssVars);
  lines.push('');

  return lines.join('\n');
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
    if (args[i]?.startsWith('--')) {
      const key = args[i].replace(/^--/, '');
      if (args[i + 1] !== undefined && !args[i + 1].startsWith('--')) {
        opts[key] = args[i + 1];
        i++;
      }
    }
  }

  if (Object.keys(opts).length === 0 || opts.help !== undefined) {
    console.log(`
brand-audit.js — Brand color audit and token generator

Usage:
  node brand-audit.js --primary '#HEX' --secondary '#HEX' [--accent '#HEX'] [--bg '#HEX'] [--text '#HEX']
  node brand-audit.js --input brand-colors.json
  node brand-audit.js --primary '#HEX' --secondary '#HEX' --format json --output tokens.json
  node brand-audit.js --primary '#HEX' --secondary '#HEX' --format css --output tokens.css

Formats: report (default, human-readable), json, css

Input JSON format:
  { "primary": "#00C2B7", "secondary": "#0A1628", "accent": "#FF6B35" }
`);
    process.exit(0);
  }

  try {
    // Parse colors from CLI or JSON file
    let colors = {};

    if (opts.input) {
      const raw = readFileSync(resolve(opts.input), 'utf8');
      colors = JSON.parse(raw);
    } else {
      // Collect all non-meta opts as colors
      const meta = new Set(['format', 'output', 'input']);
      for (const [key, val] of Object.entries(opts)) {
        if (!meta.has(key)) {
          colors[key] = val;
        }
      }
    }

    if (Object.keys(colors).length < 1) {
      console.error('Error: provide at least one color (--primary, --secondary, etc.) or --input file');
      process.exit(1);
    }

    const report = auditBrand(colors);
    const format = opts.format || 'report';

    let output;
    switch (format) {
      case 'json':
        output = JSON.stringify(report.tokens, null, 2);
        break;
      case 'css':
        output = report.cssVars;
        break;
      case 'report':
      default:
        output = formatReport(report);
        break;
    }

    if (opts.output) {
      writeFileSync(resolve(opts.output), output, 'utf8');
      console.log(`✓ Written to ${opts.output}`);
    } else {
      console.log(output);
    }
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
