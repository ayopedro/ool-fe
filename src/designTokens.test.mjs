import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

// Keeps the stylesheets on the design tokens in src/index.css: spacing on a
// 4px grid, corners from the radius tokens, and lines from the line tokens.

const root = new URL('.', import.meta.url).pathname;

function cssFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return cssFiles(path);
    return name.endsWith('.css') ? [path] : [];
  });
}

/** Every declaration outside :root, with where it is. */
function declarations() {
  const found = [];
  for (const file of cssFiles(root)) {
    const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const block of css.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
      const selector = block[1].split(';').pop().trim();
      if (selector === ':root') continue;
      for (const decl of block[2].matchAll(/(?<![\w-])([a-z][a-z-]*)\s*:\s*([^;]+);/g)) {
        found.push({
          where: `${relative(root, file)} ${selector.split('\n').pop()}`,
          property: decl[1],
          value: decl[2].trim(),
        });
      }
    }
  }
  return found;
}

const all = declarations();

test('spacing sits on the 4px grid', () => {
  const off = [];
  for (const { where, property, value } of all) {
    if (!/^(padding|margin|gap|row-gap|column-gap)/.test(property)) continue;
    if (value.includes('(')) continue;
    for (const token of value.split(/\s+/)) {
      const match = /^-?([\d.]+)(rem|px)$/.exec(token);
      if (!match) continue;
      const rem = Number(match[1]) / (match[2] === 'px' ? 16 : 1);
      // Hairlines and sub-4px optical nudges are allowed.
      if (rem < 0.25) continue;
      if (Math.abs(rem * 4 - Math.round(rem * 4)) > 1e-6)
        off.push(`${where} { ${property}: ${value} }`);
    }
  }
  assert.deepEqual(off, [], 'Use multiples of 0.25rem (see --space-* in index.css)');
});

test('corners come from the radius tokens', () => {
  const allowed = /^(var\(--radius-[a-z]+\)|50%|0|inherit)$/;
  const off = all
    .filter(({ property }) => property.includes('radius'))
    .filter(({ value }) => !value.split(/\s+/).every((part) => allowed.test(part)))
    .map(({ where, property, value }) => `${where} { ${property}: ${value} }`);
  assert.deepEqual(off, [], 'Use --radius-badge, -control, -card, -panel, -xs or -round');
});

/** A pale purple-grey: the colour of an ordinary line. */
function neutralLine(hex) {
  let x = hex.slice(1);
  if (x.length === 3) x = [...x].map((c) => c + c).join('');
  if (x.length !== 6) return false;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (l >= 0.99 || l < 0.6) return false;
  const s = max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1));
  let hue = 0;
  if (max !== min) {
    const d = max - min;
    hue = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    hue = (hue * 60 + 360) % 360;
  }
  return s <= 0.05 || (s <= 0.4 && hue >= 250 && hue <= 320);
}

test('lines come from the line tokens', () => {
  const off = all
    .filter(({ property }) => /^(border|outline)/.test(property))
    .filter(({ value }) => (value.match(/#[0-9a-f]{3,8}\b/gi) ?? []).some(neutralLine))
    .map(({ where, property, value }) => `${where} { ${property}: ${value} }`);
  assert.deepEqual(off, [], 'Use --line-soft, --line, --line-strong or --line-input');
});
