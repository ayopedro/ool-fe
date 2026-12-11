import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server, api;
const originalFetch = globalThis.fetch;
const originalStorage = globalThis.sessionStorage;
const respond = (data, status = 200) =>
  new Response(JSON.stringify(status < 400 ? { data } : { error: data }), {
    status,
  });

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000';
  globalThis.sessionStorage = {
    getItem: () => JSON.stringify({ accessToken: 'access', refreshToken: 'refresh' }),
  };
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  });
  api = await server.ssrLoadModule('/src/common/content/homepageApi.ts');
});

after(async () => {
  globalThis.fetch = originalFetch;
  globalThis.sessionStorage = originalStorage;
  await server?.close();
});

test('homepage settings load publicly and save with credentials', async () => {
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, ...options });
    return respond({
      heroImageUrl: 'https://cdn.example.com/hero.webp',
      heroImageAlt: 'Members singing',
    });
  };
  assert.deepEqual(await api.getHomepageSettings(), {
    heroImageUrl: 'https://cdn.example.com/hero.webp',
    heroImageAlt: 'Members singing',
  });
  assert.equal(requests[0].url, 'http://localhost:3000/settings/homepage');
  assert.equal(requests[0].headers.Authorization, undefined);
  await api.saveHomepageSettings({
    heroImageUrl: 'https://cdn.example.com/hero.webp',
    heroImageAlt: 'Members singing',
  });
  assert.equal(requests[1].method, 'PUT');
  assert.equal(requests[1].headers.Authorization, 'Bearer access');
  assert.deepEqual(JSON.parse(requests[1].body), {
    heroImageUrl: 'https://cdn.example.com/hero.webp',
    heroImageAlt: 'Members singing',
  });
});

test('defaults and malformed settings are told apart', async () => {
  globalThis.fetch = async () => respond({ heroImageUrl: null, heroImageAlt: null });
  assert.deepEqual(await api.getHomepageSettings(), {
    heroImageUrl: null,
    heroImageAlt: null,
  });
  for (const bad of [
    {},
    { heroImageUrl: 'javascript:alert(1)', heroImageAlt: 'x' },
    { heroImageUrl: 'https://x.test/a.png', heroImageAlt: ' ' },
  ]) {
    globalThis.fetch = async () => respond(bad);
    await assert.rejects(api.getHomepageSettings(), /invalid homepage settings/);
  }
});

test('uploads send the file and reject unusable files first', async () => {
  let request;
  globalThis.fetch = async (url, options) => {
    request = { url, ...options };
    return respond({ url: 'https://cdn.example.com/new.jpg' });
  };
  const file = new File(['x'], 'hero.jpg', { type: 'image/jpeg' });
  assert.equal(await api.uploadHeroImage(file), 'https://cdn.example.com/new.jpg');
  assert.equal(request.url, 'http://localhost:3000/uploads/images?folder=homepage');
  assert.equal(request.body.get('file').name, 'hero.jpg');
  assert.equal(api.heroFileProblem(file), null);
  assert.match(
    api.heroFileProblem(new File(['x'], 'hero.gif', { type: 'image/gif' })),
    /JPEG, PNG or WebP/,
  );
  assert.match(api.heroFileProblem({ type: 'image/png', size: 5 * 1024 * 1024 + 1 }), /5 MB/);
});
