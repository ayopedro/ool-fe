import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from '../../../common/test/render.mjs';

let server;
let api;
let FeedTimestamp;
const originalFetch = globalThis.fetch;
const originalStorage = globalThis.sessionStorage;

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000';
  globalThis.sessionStorage = {
    getItem: () => JSON.stringify({ accessToken: 'access', refreshToken: 'refresh' }),
  };
  server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  api = await server.ssrLoadModule('/src/connect/feed/api/feed.ts');
  ({ FeedTimestamp } = await server.ssrLoadModule(
    '/src/connect/feed/components/FeedTimestamp.tsx',
  ));
});

after(async () => {
  globalThis.fetch = originalFetch;
  globalThis.sessionStorage = originalStorage;
  await server?.close();
});

test('feed requests use authentication, cursor encoding and the agreed post routes', async () => {
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, ...options });
    return new Response(JSON.stringify({ message: 'Success', data: null }), { status: 200 });
  };
  await api.getFeed();
  await api.getFeed('next page/+');
  await api.createFeedPost('Hello');
  await api.deleteFeedPost('post/id');
  await api.setFeedReaction({ type: 'MEMBER_POST', sourceId: 'post/id' }, 'LOVE');
  await api.setFeedReaction({ type: 'ANNOUNCEMENT', sourceId: 'post/id' }, null);
  assert.ok(requests.every((request) => request.headers.Authorization === 'Bearer access'));
  assert.equal(requests[0].url, 'http://localhost:3000/feed?limit=8');
  assert.equal(requests[1].url, 'http://localhost:3000/feed?limit=8&cursor=next+page%2F%2B');
  assert.equal(requests[2].url, 'http://localhost:3000/feed/posts');
  assert.equal(requests[2].method, 'POST');
  assert.deepEqual(JSON.parse(requests[2].body), { content: 'Hello', images: [] });
  assert.equal(requests[3].url, 'http://localhost:3000/feed/posts/post%2Fid');
  assert.equal(requests[3].method, 'DELETE');
  assert.equal(requests[4].url, 'http://localhost:3000/feed/items/MEMBER_POST/post%2Fid/reaction');
  assert.equal(requests[4].method, 'PUT');
  assert.deepEqual(JSON.parse(requests[4].body), { reaction: 'LOVE' });
  assert.equal(requests[5].url, 'http://localhost:3000/feed/items/ANNOUNCEMENT/post%2Fid/reaction');
  assert.equal(requests[5].method, 'DELETE');
  assert.equal(requests[5].body, undefined);
});

test('feed errors propagate and paginated items are deduplicated', async () => {
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ error: { message: 'Post unavailable' } }), { status: 404 });
  await assert.rejects(api.deleteFeedPost('missing'), { status: 404, message: 'Post unavailable' });
  assert.deepEqual(api.mergeFeedItems([{ id: 'a' }], [{ id: 'a' }, { id: 'b' }, { id: 'b' }]), [
    { id: 'a' },
    { id: 'b' },
  ]);
});

test('feed shows the supplied publication time without inventing unknown dates', () => {
  const known = renderToStaticMarkup(
    createElement(FeedTimestamp, {
      item: { type: 'ANNOUNCEMENT', createdAt: '2026-01-02T12:00:00Z' },
    }),
  );
  assert.match(known, /<time datetime="2026-01-02T12:00:00Z">/i);
  const unknown = renderToStaticMarkup(
    createElement(FeedTimestamp, { item: { type: 'ANNOUNCEMENT', createdAt: null } }),
  );
  assert.match(unknown, /Publication date unavailable/);
  assert.doesNotMatch(unknown, /<time/);
});
