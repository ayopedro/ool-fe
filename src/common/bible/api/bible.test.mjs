import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server, api;
const originalFetch = globalThis.fetch;
const originalStorage = globalThis.sessionStorage;
const version = {
  id: 1,
  abbreviation: 'KJV',
  title: 'King James Version',
  copyright: 'Public domain',
};
const respond = (data, status = 200) =>
  new Response(JSON.stringify(status < 400 ? { data } : { error: data }), {
    status,
  });
const book = (id, canon, count) => ({
  id,
  title: id,
  canon,
  chapters: Array.from({ length: count }, (_, i) => ({
    number: String(i + 1),
    passageId: `${id}.${i + 1}`,
    verseCount: 10,
  })),
});
const books = [book('MAL', 'old_testament', 2), book('MAT', 'new_testament', 2)];

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000';
  globalThis.sessionStorage = {
    getItem: () => JSON.stringify({ accessToken: 'access', refreshToken: 'refresh' }),
  };
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  });
  api = await server.ssrLoadModule('/src/common/bible/api/bible.ts');
});

after(async () => {
  globalThis.fetch = originalFetch;
  globalThis.sessionStorage = originalStorage;
  await server?.close();
});

test('verse of the day is public and passages are signed in', async () => {
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, ...options });
    return respond({
      date: '2026-11-29',
      passageId: 'JHN.3.16',
      reference: 'John 3:16',
      text: 'For God…',
      version,
    });
  };
  const verse = await api.getVerseOfTheDay();
  assert.equal(verse.reference, 'John 3:16');
  assert.equal(verse.version.copyright, 'Public domain');
  assert.equal(requests[0].url, 'http://localhost:3000/bible/verse-of-the-day');
  assert.equal(requests[0].headers.Authorization, undefined);
  await api.getPassage('JHN.3');
  assert.equal(requests[1].url, 'http://localhost:3000/bible/passages/JHN.3');
  assert.equal(requests[1].headers.Authorization, 'Bearer access');
});

test('passages without copyright are rejected rather than shown', async () => {
  globalThis.fetch = async () =>
    respond({
      passageId: 'JHN.3',
      reference: 'John 3',
      text: 'x',
      version: { ...version, copyright: undefined },
    });
  await assert.rejects(api.getPassage('JHN.3'), /unexpected Bible response/);
});

test('unavailable and missing passages are told apart', async () => {
  globalThis.fetch = async () => respond({ message: 'The Bible is not set up yet' }, 503);
  const notSetUp = await api.getVerseOfTheDay().catch((failure) => failure);
  assert.equal(api.bibleUnavailable(notSetUp), true);
  assert.equal(api.bibleErrorMessage(notSetUp, ''), 'The Bible is not set up yet');
  globalThis.fetch = async () => respond({ message: 'Bad gateway' }, 502);
  assert.equal(
    api.bibleUnavailable(await api.getPassage('JHN.3').catch((failure) => failure)),
    true,
  );
  globalThis.fetch = async () => respond({ message: 'Not found' }, 404);
  const missing = await api.getPassage('XYZ.1').catch((failure) => failure);
  assert.equal(api.bibleUnavailable(missing), false);
  assert.equal(api.bibleErrorMessage(missing, ''), 'That passage couldn’t be found.');
});

test('chapter navigation crosses books and groups by testament', () => {
  assert.equal(api.chapterOf('JHN.3.16-18'), 'JHN.3');
  assert.equal(api.chapterOf('JHN.3'), 'JHN.3');
  const edge = api.adjacentChapters(books, 'MAL.2');
  assert.equal(edge.previous.passageId, 'MAL.1');
  assert.equal(edge.next.passageId, 'MAT.1');
  assert.equal(api.adjacentChapters(books, 'MAL.1').previous, null);
  assert.equal(api.adjacentChapters(books, 'MAT.2').next, null);
  assert.equal(api.adjacentChapters(books, 'ZZZ.1').next, null);
  assert.deepEqual(
    api.groupByCanon(books).map((group) => group.label),
    ['Old Testament', 'New Testament'],
  );
});
