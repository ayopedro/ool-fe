import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server, api, auth;
const originalFetch = globalThis.fetch;
const originalStorage = globalThis.sessionStorage;

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000';
  globalThis.sessionStorage = {
    getItem: () => JSON.stringify({ accessToken: 'access', refreshToken: 'refresh' }),
  };
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  });
  api = await server.ssrLoadModule('/src/common/devotionals/api/devotionals.ts');
  auth = await server.ssrLoadModule('/src/common/auth/api/auth.ts');
});

after(async () => {
  globalThis.fetch = originalFetch;
  globalThis.sessionStorage = originalStorage;
  await server?.close();
});

test('reading is public; importing and removing are signed in', async () => {
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, ...options });
    return new Response(JSON.stringify({ data: {} }));
  };
  await api.getDevotional(undefined, 'ADULT');
  await api.getDevotional('2027-01-01', 'TEEN');
  await api.importDevotionals(new File(['date'], 'a.csv'), 'TEEN');
  await api.removeDevotionalYear(2027, 'ADULT');
  assert.deepEqual(
    requests.map(({ url, method }) => [method, url.replace('http://localhost:3000/', '')]),
    [
      ['GET', 'devotionals/today?audience=ADULT'],
      ['GET', 'devotionals/2027-01-01?audience=TEEN'],
      ['POST', 'devotionals/import'],
      ['DELETE', 'devotionals/years/2027?audience=ADULT'],
    ],
  );
  assert.equal(requests[0].headers.Authorization, undefined);
  assert.equal(requests[2].headers.Authorization, 'Bearer access');
  assert.equal(requests[2].body.get('audience'), 'TEEN');
});

test('links keep the audience', () => {
  assert.equal(api.devotionalPath(), '/devotionals');
  assert.equal(
    api.devotionalPath('2027-01-01', 'TEEN'),
    '/devotionals/open-heavens/2027-01-01?audience=teen',
  );
  assert.equal(api.audienceFrom(new URLSearchParams('audience=teen')), 'TEEN');
  assert.equal(api.audienceFrom(new URLSearchParams('audience=other')), 'ADULT');
});

test('import problems are read from the server’s list of rows', () => {
  const failure = new auth.ApiError('Nothing was imported', 400, { file: ['Row 2: x', 3] });
  assert.deepEqual(api.importProblems(failure), ['Row 2: x']);
  assert.deepEqual(api.importProblems(new Error('x')), []);
});
