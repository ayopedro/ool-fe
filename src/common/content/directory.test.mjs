import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server, fetchDirectory;
const originalFetch = globalThis.fetch;

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000';
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  });
  ({ fetchDirectory } = await server.ssrLoadModule('/src/common/content/directory.ts'));
});

after(async () => {
  globalThis.fetch = originalFetch;
  await server?.close();
});

test('group directory preserves the backend ID when a public slug is present', async () => {
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        data: [
          {
            id: 'group-uuid',
            slug: 'music',
            name: 'Music',
            tagline: '',
            description: '',
            leader: '',
            activities: '',
            image: null,
            audience: null,
            hue: null,
            access: 'open',
          },
        ],
      }),
      { status: 200 },
    );
  const [group] = await fetchDirectory('groups', new AbortController().signal);
  assert.equal(group.id, 'music');
  assert.equal(group.backendId, 'group-uuid');
});
