import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server, api;
const originalFetch = globalThis.fetch;

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000';
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  });
  api = await server.ssrLoadModule('/src/common/hymns/api/hymns.ts');
});

after(async () => {
  globalThis.fetch = originalFetch;
  await server?.close();
});

test('asks for every hymn, a search and one hymn', async () => {
  const paths = [];
  globalThis.fetch = async (url) => {
    paths.push(url.replace('http://localhost:3000/', ''));
    return new Response(JSON.stringify({ data: [] }));
  };
  await api.getHymns('');
  await api.getHymns('grace & peace');
  await api.getHymn('12');
  assert.deepEqual(paths, ['hymns', 'hymns?q=grace%20%26%20peace', 'hymns/12']);
});

test('groups hymns by section, keeping their order', () => {
  const hymn = (number, section) => ({ number, title: 'Sample', section });
  assert.deepEqual(
    api
      .bySection([hymn(1, 'B'), hymn(2, 'A'), hymn(3, 'B')])
      .map(([name, list]) => [name, list.map((item) => item.number)]),
    [
      ['B', [1, 3]],
      ['A', [2]],
    ],
  );
});

test('credits writers and translators', () => {
  const author = { name: 'A', role: 'author', died: 1748 };
  const translator = { name: 'T', role: 'translator', died: 1881 };
  const old = { name: 'Scottish Psalter', role: 'author', died: null };
  assert.equal(api.wordsBy([author]), 'A (died 1748)');
  assert.equal(api.wordsBy([author, translator]), 'A (died 1748), translated by T (died 1881)');
  assert.equal(api.wordsBy([translator]), 'Translated by T (died 1881)');
  assert.equal(api.wordsBy([old]), 'Scottish Psalter');
});

test('numbers the verses but not the chorus', () => {
  const part = (refrain) => ({ refrain, lines: ['Sample'] });
  assert.deepEqual(
    api.numbered([part(false), part(true), part(false)]).map((verse) => verse.label),
    ['Verse 1', 'Chorus', 'Verse 2'],
  );
});
