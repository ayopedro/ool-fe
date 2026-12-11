import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server;
let api;
const originalFetch = globalThis.fetch;
const originalStorage = globalThis.sessionStorage;
let token = 'access';

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000';
  globalThis.sessionStorage = {
    getItem: () => token && JSON.stringify({ accessToken: token, refreshToken: 'refresh' }),
  };
  server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
  });
  api = await server.ssrLoadModule('/src/connect/notifications/api/notifications.ts');
});

after(async () => {
  globalThis.fetch = originalFetch;
  globalThis.sessionStorage = originalStorage;
  await server?.close();
});

test('notification requests use the authenticated API contract', async () => {
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, ...options });
    return new Response(JSON.stringify({ data: {} }), { status: 200 });
  };
  await api.getNotifications('next page');
  await api.markNotificationRead('notification/id');
  await api.getNotificationPreferences();
  await api.getNotificationFellowships();
  await api.setNotificationTypeMuted('FELLOWSHIP_REPLY', true);
  await api.setFellowshipMuted('fellowship/id', false);
  assert.ok(requests.every((request) => request.headers.Authorization === 'Bearer access'));
  assert.equal(requests[0].url, 'http://localhost:3000/notifications?limit=20&cursor=next+page');
  assert.equal(requests[1].url, 'http://localhost:3000/notifications/notification%2Fid/read');
  assert.equal(requests[1].method, 'PATCH');
  assert.equal(requests[2].url, 'http://localhost:3000/notifications/preferences');
  assert.equal(requests[3].url, 'http://localhost:3000/fellowships/mine');
  assert.equal(requests[4].method, 'PUT');
  assert.equal(
    requests[4].url,
    'http://localhost:3000/notifications/preferences/types/FELLOWSHIP_REPLY',
  );
  assert.deepEqual(JSON.parse(requests[4].body), { muted: true });
  assert.equal(
    requests[5].url,
    'http://localhost:3000/notifications/preferences/fellowships/fellowship%2Fid',
  );
  assert.deepEqual(JSON.parse(requests[5].body), { muted: false });
});

test('missing credentials and server errors do not look like success', async () => {
  token = null;
  await assert.rejects(api.getNotifications(), /sign in/i);
  token = 'access';
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ error: { message: 'Not available' } }), {
      status: 403,
    });
  await assert.rejects(api.setNotificationTypeMuted('ANNOUNCEMENT', true), {
    status: 403,
    message: 'Not available',
  });
});

test('unread check asks the API for one unread notification', async () => {
  const urls = [];
  globalThis.fetch = async (url) => {
    urls.push(url);
    return new Response(
      JSON.stringify({
        data: { items: [{ readAt: null }], nextCursor: 'unused' },
      }),
      { status: 200 },
    );
  };
  assert.equal(await api.hasUnreadNotifications(), true);
  assert.equal(urls.length, 1);
  assert.match(urls[0], /status=unread/);
  assert.match(urls[0], /limit=1/);
});

test('unread check returns false when nothing is unread and propagates errors', async () => {
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        data: { items: [{ readAt: '2026-01-01' }], nextCursor: null },
      }),
      { status: 200 },
    );
  assert.equal(await api.hasUnreadNotifications(), false);
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ error: { message: 'Not available' } }), {
      status: 503,
    });
  await assert.rejects(api.hasUnreadNotifications(), {
    status: 503,
    message: 'Not available',
  });
});

test('mark all reads unread notifications on every page and preserves partial results on failure', async () => {
  const marked = [];
  let failSecond = false;
  globalThis.fetch = async (url, options) => {
    if (options.method === 'PATCH') {
      if (url.includes('/second/') && failSecond)
        return new Response(JSON.stringify({ error: { message: 'Not available' } }), {
          status: 503,
        });
      const id = url.includes('/first/') ? 'first' : 'second';
      return new Response(JSON.stringify({ data: { id, readAt: '2026-01-01' } }), { status: 200 });
    }
    const page = url.includes('cursor=')
      ? { items: [{ id: 'second', readAt: null }], nextCursor: null }
      : {
          items: [
            { id: 'first', readAt: null },
            { id: 'already-read', readAt: '2026-01-01' },
          ],
          nextCursor: 'older',
        };
    return new Response(JSON.stringify({ data: page }), { status: 200 });
  };
  await api.markAllNotificationsRead(
    (item) => marked.push(item.id),
    () => true,
  );
  assert.deepEqual(marked, ['first', 'second']);
  marked.length = 0;
  failSecond = true;
  await assert.rejects(
    api.markAllNotificationsRead(
      (item) => marked.push(item.id),
      () => true,
    ),
    { status: 503 },
  );
  assert.deepEqual(marked, ['first']);
});
