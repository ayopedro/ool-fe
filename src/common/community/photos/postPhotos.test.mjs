import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server;
let photos;
const originalFetch = globalThis.fetch;
const originalStorage = globalThis.sessionStorage;

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000';
  globalThis.sessionStorage = {
    getItem: () => JSON.stringify({ accessToken: 'access', refreshToken: 'refresh' }),
  };
  server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  photos = await server.ssrLoadModule('/src/common/community/photos/postPhotos.ts');
});

after(async () => {
  globalThis.fetch = originalFetch;
  globalThis.sessionStorage = originalStorage;
  await server.close();
});

test('accepts JPEG, PNG and WebP photos up to 5 MB', () => {
  assert.equal(photos.photoProblem({ type: 'image/jpeg', size: 1000 }), null);
  assert.equal(photos.photoProblem({ type: 'image/webp', size: 5 * 1024 * 1024 }), null);
  assert.match(photos.photoProblem({ type: 'image/gif', size: 10 }), /JPEG, PNG or WebP/);
  assert.match(photos.photoProblem({ type: 'image/png', size: 5 * 1024 * 1024 + 1 }), /5 MB/);
});

test('uploads a photo as a file to the post photo endpoint', async () => {
  let call;
  globalThis.fetch = async (url, init) => {
    call = { url: String(url), init };
    return new Response(JSON.stringify({ data: { url: 'https://media.example/p.webp' } }), {
      status: 201,
      headers: { 'content-type': 'application/json' },
    });
  };
  const result = await photos.uploadPostPhoto(new File(['x'], 'p.png', { type: 'image/png' }));
  assert.equal(result.url, 'https://media.example/p.webp');
  assert.equal(call.url, 'http://localhost:3000/uploads/post-images');
  assert.equal(call.init.method, 'POST');
  assert.ok(call.init.body instanceof FormData);
  assert.ok(call.init.body.get('file') instanceof File);
});
