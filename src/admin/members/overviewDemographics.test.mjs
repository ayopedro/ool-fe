import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from '../../common/test/render.mjs';
import { createServer } from 'vite';

let server;
let OverviewDemographics;

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  ({ OverviewDemographics } = await server.ssrLoadModule(
    '/src/admin/members/components/OverviewDemographics.tsx',
  ));
});

after(async () => {
  await server?.close();
});

test('shows clear empty states without inventing demographic data', () => {
  const html = renderToStaticMarkup(
    createElement(OverviewDemographics, { gender: [], ageBands: [] }),
  );
  assert.match(html, /No gender data available\./);
  assert.match(html, /No dates of birth added yet\./);
  assert.match(html, /every member who has added a date of birth/);
  assert.doesNotMatch(html, /<ul/);
});

test('renders returned demographic labels and counts, including zero counts', () => {
  const html = renderToStaticMarkup(
    createElement(OverviewDemographics, {
      gender: [
        { gender: 'NOT_SPECIFIED', _count: { _all: 0 } },
        { gender: 'FEMALE', _count: { _all: 3 } },
      ],
      ageBands: [{ ageBand: 'AGE_25_34', _count: { _all: 2 } }],
    }),
  );
  assert.match(html, /NOT SPECIFIED<\/span><strong>0<\/strong>/);
  assert.match(html, /FEMALE<\/span><strong>3<\/strong>/);
  assert.match(html, /AGE 25 34<\/span><strong>2<\/strong>/);
  assert.doesNotMatch(html, /No gender data available|No shared age bands/);
});
