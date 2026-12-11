import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server;
let api;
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
  api = await server.ssrLoadModule('/src/common/content/livestreamApi.ts');
});

after(async () => {
  globalThis.fetch = originalFetch;
  globalThis.sessionStorage = originalStorage;
  await server?.close();
});

test('public read and authenticated save use the agreed settings contract', async () => {
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, ...options });
    return new Response(
      JSON.stringify({
        message: 'Success',
        data: options.method === 'PUT' ? JSON.parse(options.body) : { url: '', enabled: false },
      }),
    );
  };
  assert.deepEqual(await api.getLivestream(), { url: '', enabled: false });
  const settings = { url: 'https://youtu.be/M7lc1UVf-VE', enabled: true };
  assert.deepEqual(await api.saveLivestream(settings), settings);
  assert.equal(calls[0].url, 'http://localhost:3000/settings/livestream');
  assert.equal(calls[0].headers.Authorization, undefined);
  assert.equal(calls[1].method, 'PUT');
  assert.equal(calls[1].headers.Authorization, 'Bearer access');
  assert.deepEqual(JSON.parse(calls[1].body), settings);
});

test('validation rejects malformed or unsafe settings and preserves server errors', async () => {
  for (const settings of [
    { url: '', enabled: true },
    { url: 'javascript:alert(1)', enabled: true },
    { url: 'x'.repeat(2049), enabled: false },
  ]) {
    assert.equal(api.validLivestream(settings), false);
  }
  assert.equal(api.validLivestream({ url: 'https://example.org/live', enabled: false }), true);
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ data: { url: 'javascript:alert(1)', enabled: true } }));
  await assert.rejects(api.getLivestream(), /invalid livestream settings/);
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ error: { message: 'Forbidden' } }), {
      status: 403,
    });
  await assert.rejects(api.saveLivestream({ url: '', enabled: false }), {
    status: 403,
  });
});
