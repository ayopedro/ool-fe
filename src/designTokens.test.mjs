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
      for (const decl of block[2].matchAll(/(?<![\w-])((?:--)?[a-z][a-z-]*)\s*:\s*([^;]+);/g)) {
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
  // A pill's corner comes through --pill-r (and a segmented control's through --seg-r).
  const allowed =
    /^(var\(--radius-[a-z]+\)|var\(--(pill|seg)-r\)|var\(--pill-inner-r\)|50%|0|inherit)$/;
  const off = all
    .filter(({ property }) => property.includes('radius'))
    .filter(({ value }) => !value.split(/\s+/).every((part) => allowed.test(part)))
    .map(({ where, property, value }) => `${where} { ${property}: ${value} }`);
  assert.deepEqual(off, [], 'Use --radius-badge, -control, -card, -panel, -xs or -round');
});

test('pill corners are radius tokens too', () => {
  // Concentric pills (see index.css): the corner is a radius token, a full round end, or the
  // corner of the segmented control around it less its inset.
  const allowed =
    /^(var\(--radius-[a-z]+\)|calc\(var\(--pill-h\) \/ 2\)|calc\(var\(--seg-r\) - var\(--seg-inset\)\))$/;
  const off = all
    .filter(({ property }) => property === '--pill-r' || property === '--seg-r')
    .filter(({ value }) => !allowed.test(value))
    .map(({ where, property, value }) => `${where} { ${property}: ${value} }`);
  assert.deepEqual(off, []);
});

test('pill sizes have units, so the padding sums work', () => {
  // calc(0 + 0.21 * 1rem) is invalid: a bare 0 can't be added to a length.
  const off = all
    .filter(({ property }) => /^--(pill|seg)-/.test(property))
    .filter(({ value }) => /^-?[\d.]+$/.test(value))
    .map(({ where, property, value }) => `${where} { ${property}: ${value} }`);
  assert.deepEqual(off, []);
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

test('text sizes come from the type scale', () => {
  const allowed = /^(var\(--text-[a-z]+\)|inherit|[\d.]+em|100%|smaller|larger)( !important)?$/;
  const off = [];
  for (const { where, property, value } of all) {
    // The homepage hero wordmark is the brand's one oversized headline.
    if (where.endsWith(' .hero h1')) continue;
    if (property === 'font-size' && !allowed.test(value)) off.push(`${where} { ${value} }`);
    if (property === 'font') {
      const size = /^(?:\d00\s+)?(\S+?)(?:\s*\/|\s)/.exec(value)?.[1];
      if (size && /^[\d.]+(rem|px)$/.test(size)) off.push(`${where} { font: ${value} }`);
    }
  }
  assert.deepEqual(
    off,
    [],
    'Use --text-caption, -small, -ui, -body, -title, -subheading, -heading or -display',
  );
});

test('three weights: 400, 600 and 700', () => {
  const off = all
    .filter(({ property, value }) =>
      property === 'font-weight'
        ? !/^(400|600|700|normal|bold|inherit)$/.test(value)
        : property === 'font' &&
          /^(?:italic\s+)?(\d00)\s/.test(value) &&
          !/^(?:italic\s+)?(400|600|700)\s/.test(value),
    )
    .map(({ where, property, value }) => `${where} { ${property}: ${value} }`);
  assert.deepEqual(off, []);
});

test('labels are sentence case', () => {
  const off = all
    .filter(({ property, value }) => property === 'text-transform' && value === 'uppercase')
    .map(({ where }) => where);
  assert.deepEqual(off, []);
});

function sourceFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return name.endsWith('.tsx') ? [path] : [];
  });
}

test('icons come in three sizes with one line', () => {
  // 16 beside small text and in badges, 20 in buttons and navigation, 24 for
  // feature icons. A 12px mark inside a tiny status circle keeps stroke 3,
  // which draws the same visible line as a 20px icon.
  const off = [];
  for (const file of sourceFiles(root)) {
    const source = readFileSync(file, 'utf8');
    if (!source.includes("'lucide-react'")) continue;
    for (const match of source.matchAll(
      /<[A-Z]\w*[^>]*?\bsize=\{(\d+)\}[^>]*>|\{ size: (\d+)\b[^}]*\}/g,
    )) {
      const size = Number(match[1] ?? match[2]);
      const mark = size === 12 && match[0].includes('strokeWidth={3}');
      if (![16, 20, 24].includes(size) && !mark) off.push(`${relative(root, file)}: ${match[0]}`);
      if (/strokeWidth/.test(match[0]) && !mark) off.push(`${relative(root, file)}: ${match[0]}`);
    }
  }
  assert.deepEqual(off, []);
});

test('load errors use the shared ErrorState', () => {
  // A hand-made "Try again" button means a hand-made error state; use
  // <ErrorState onRetry> from common/components/StateMessage instead.
  const off = sourceFiles(root)
    .filter((file) => !/(StateMessage|AppError|QuizPage)\.tsx$/.test(file)) // full-page screens
    .filter((file) => />\s*Try again\s*<\/button>/.test(readFileSync(file, 'utf8')))
    .map((file) => relative(root, file));
  assert.deepEqual(off, []);
});

test('transitions take their timing from the motion tokens', () => {
  // --dur-press / quick / move / panel with --ease-swap or --ease-settle (see index.css).
  const off = all
    .filter((d) => d.property === 'transition' && d.value !== 'none')
    .filter((d) =>
      /(^|[\s,(])[\d.]+m?s\b|(?<![\w-])(ease|ease-in|ease-out|ease-in-out|linear)(?![\w-])|cubic-bezier/.test(
        d.value.replace(/var\([^()]*(\([^()]*\))?[^()]*\)/g, ''),
      ),
    )
    .map((d) => `${d.where}: ${d.value}`);
  assert.deepEqual(off, []);
});
