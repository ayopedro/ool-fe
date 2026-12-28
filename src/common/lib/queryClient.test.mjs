import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server;
let cache;
let auth;
const originalFetch = globalThis.fetch;

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000';
  server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  cache = await server.ssrLoadModule('/src/common/lib/queryClient.ts');
  auth = await server.ssrLoadModule('/src/common/auth/api/auth.ts');
});

after(async () => {
  globalThis.fetch = originalFetch;
  await server.close();
});

function seed() {
  const { queryClient } = cache;
  queryClient.clear();
  for (const key of [
    ['admin', 'dashboard'],
    ['groups', 'g1'],
    ['notifications', 'unread'],
    ['content'],
  ])
    queryClient.setQueryData(key, { loaded: true });
  return queryClient;
}

const stale = (client, key) => client.getQueryState(key)?.isInvalidated === true;

test('a change on the server marks everything cached as stale', async () => {
  const client = seed();
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ data: { ok: true } }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  await auth.apiRequest('help-bank/offers/o1/approve', { method: 'POST' });
  for (const key of [
    ['admin', 'dashboard'],
    ['groups', 'g1'],
    ['notifications', 'unread'],
    ['content'],
  ])
    assert.equal(stale(client, key), true, key.join('/'));
});

test('reading, signing in and uploading leave the cache alone', async () => {
  const client = seed();
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ data: { ok: true } }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  await auth.apiRequest('groups/g1');
  await auth.apiRequest('auth/refresh', { method: 'POST' });
  await auth.apiRequest('uploads/post-images', { method: 'POST' });
  assert.equal(stale(client, ['groups', 'g1']), false);
  assert.equal(stale(client, ['admin', 'dashboard']), false);
});

test('a failed change leaves the cache alone', async () => {
  const client = seed();
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ error: { message: 'No' } }), {
      status: 400,
      headers: { 'content-type': 'application/json' },
    });
  await assert.rejects(auth.apiRequest('groups/g1/join', { method: 'POST' }));
  assert.equal(stale(client, ['groups', 'g1']), false);
});
