import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server;
let api;
const originalFetch = globalThis.fetch;
const originalStorage = globalThis.sessionStorage;

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000/api';
  globalThis.sessionStorage = {
    getItem: () => JSON.stringify({ accessToken: 'access', refreshToken: 'refresh' }),
    removeItem: () => {},
  };
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  });
  api = await server.ssrLoadModule('/src/common/bulletins/api/bulletins.ts');
});

after(async () => {
  globalThis.fetch = originalFetch;
  globalThis.sessionStorage = originalStorage;
  await server?.close();
});

test('public list and PDF links use the backend contract', async () => {
  let request;
  const bulletin = {
    id: 'one',
    sundayDate: '2026-11-29',
    title: 'First Sunday of Advent',
    createdAt: '2026-11-28T10:00:00Z',
  };
  globalThis.fetch = async (url, options) => {
    request = { url, ...options };
    return new Response(JSON.stringify({ data: [bulletin] }));
  };
  assert.deepEqual(await api.getBulletins(), [bulletin]);
  assert.equal(request.url, 'http://localhost:3000/api/bulletins');
  assert.equal(request.headers.Authorization, undefined);
  assert.equal(api.bulletinPdfUrl('a/b'), 'http://localhost:3000/api/bulletins/a%2Fb/pdf');
  assert.equal(
    api.bulletinPdfUrl('one', true),
    'http://localhost:3000/api/bulletins/one/pdf?download=1',
  );
});

test('upload and replacement send authorized multipart requests', async () => {
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, ...options });
    return new Response(JSON.stringify({ data: { id: 'one', sundayDate: '2026-11-29' } }));
  };
  const file = new File(['%PDF-1.7'], 'bulletin.pdf', {
    type: 'application/pdf',
  });
  await api.uploadBulletin('2026-11-29', 'First Sunday of Advent', file);
  await api.replaceBulletin('one', file);
  await api.deleteBulletin('a/b');
  assert.equal(requests[0].url, 'http://localhost:3000/api/bulletins');
  assert.equal(requests[0].method, 'POST');
  assert.equal(requests[0].body.get('sundayDate'), '2026-11-29');
  assert.equal(requests[0].body.get('title'), 'First Sunday of Advent');
  assert.equal(requests[0].body.get('file').name, 'bulletin.pdf');
  assert.equal(requests[1].url, 'http://localhost:3000/api/bulletins/one/pdf');
  assert.equal(requests[1].method, 'PUT');
  assert.equal(requests[1].body.get('sundayDate'), null);
  assert.equal(requests[1].body.get('title'), null);
  assert.equal(requests[1].body.get('file').name, 'bulletin.pdf');
  assert.equal(requests[2].url, 'http://localhost:3000/api/bulletins/a%2Fb');
  assert.equal(requests[2].method, 'DELETE');
  for (const request of requests) {
    assert.equal(request.headers.Authorization, 'Bearer access');
    assert.equal(request.headers['Content-Type'], undefined);
  }
});

test('Sunday validation rejects invalid dates and other days without timezone shifts', () => {
  assert.equal(api.isSunday('2026-11-29'), true);
  assert.equal(api.isSunday('2026-11-30'), false);
  assert.equal(api.isSunday('2026-02-29'), false);
  assert.equal(api.isSunday(''), false);
  assert.equal(api.formatSunday('2026-11-29'), '29 November 2026');
});

test('bulletins are grouped by Sunday, one group for each service on the same day', () => {
  const bulletin = (id, sundayDate, title) => ({
    id,
    sundayDate,
    title,
    createdAt: '2026-11-28T10:00:00Z',
  });
  const first = bulletin('a', '2026-11-29', 'First service');
  const second = bulletin('b', '2026-11-29', 'Second service');
  const before = bulletin('c', '2026-11-22', null);
  assert.deepEqual(api.groupBySunday([first, second, before]), [
    { sundayDate: '2026-11-29', bulletins: [first, second] },
    { sundayDate: '2026-11-22', bulletins: [before] },
  ]);
  assert.deepEqual(api.groupBySunday([]), []);
  assert.equal(api.describeBulletin(first), 'First service, 29 November 2026');
  assert.equal(api.describeBulletin(before), 'the bulletin for 22 November 2026');
});
