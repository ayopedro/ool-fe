import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server;
let session;
let notifications;
let fellowships;
let newsletter;
const originalFetch = globalThis.fetch;
const originalStorage = globalThis.sessionStorage;
const values = new Map();
const user = {
  id: '1',
  email: 'admin@example.com',
  role: 'admin',
  scopes: [],
  profile: null,
};

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000';
  globalThis.sessionStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  });
  session = await server.ssrLoadModule('/src/common/auth/session.ts');
  notifications = await server.ssrLoadModule('/src/connect/notifications/api/notifications.ts');
  fellowships = await server.ssrLoadModule('/src/common/fellowships/api/fellowships.ts');
  newsletter = await server.ssrLoadModule('/src/common/newsletter/api/newsletter.ts');
});

after(async () => {
  globalThis.fetch = originalFetch;
  globalThis.sessionStorage = originalStorage;
  await server?.close();
});

test('concurrent portal requests refresh once and retry with rotated credentials', async () => {
  session.saveTokens({ accessToken: 'expired', refreshToken: 'old-refresh' });
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, ...options });
    if (url.endsWith('/auth/refresh'))
      return Response.json({
        data: { accessToken: 'new-access', refreshToken: 'new-refresh' },
      });
    if (url.endsWith('/auth/me'))
      return options.headers.Authorization === 'Bearer expired'
        ? Response.json({ error: { message: 'Expired' } }, { status: 401 })
        : Response.json({ data: user });
    return options.headers.Authorization === 'Bearer expired'
      ? Response.json({ error: { message: 'Expired' } }, { status: 401 })
      : Response.json({ data: {} });
  };
  await Promise.all([
    notifications.setNotificationTypeMuted('ANNOUNCEMENT', true),
    fellowships.deleteFellowshipPost('fellowship', 'post'),
    newsletter.sendNewsletter('document', 'revision', 'request'),
  ]);
  assert.equal(calls.filter((call) => call.url.endsWith('/auth/refresh')).length, 1);
  const retries = calls.filter(
    (call) => call.headers.Authorization === 'Bearer new-access' && !call.url.endsWith('/auth/me'),
  );
  assert.deepEqual(retries.map((call) => call.method).sort(), ['DELETE', 'POST', 'PUT']);
  assert.deepEqual(JSON.parse(values.get('ool-auth-tokens')), {
    accessToken: 'new-access',
    refreshToken: 'new-refresh',
  });
});

test('session restore retains the backend superadmin identity', async () => {
  const superAdmin = { ...user, isSuperAdmin: true };
  session.saveTokens({ accessToken: 'access', refreshToken: 'refresh' });
  globalThis.fetch = async (url) => {
    assert.ok(url.endsWith('/auth/me'));
    return Response.json({ data: superAdmin });
  };
  assert.deepEqual(await session.restoreSession(), superAdmin);
});

test('expired refresh token clears the session and does not retry the action', async () => {
  session.saveTokens({
    accessToken: 'expired',
    refreshToken: 'expired-refresh',
  });
  const calls = [];
  let observed = user;
  const unsubscribe = session.subscribeSession((value) => {
    observed = value;
  });
  globalThis.fetch = async (url) => {
    calls.push(url);
    return Response.json({ error: { message: 'Expired' } }, { status: 401 });
  };
  await assert.rejects(notifications.getNotifications(), /session has expired/i);
  unsubscribe();
  assert.equal(observed, null);
  assert.equal(values.has('ool-auth-tokens'), false);
  assert.equal(calls.filter((url) => url.includes('/notifications')).length, 1);
});

test('an in-flight action is not replayed after the session changes', async () => {
  session.saveTokens({ accessToken: 'old', refreshToken: 'old-refresh' });
  let release;
  globalThis.fetch = () =>
    new Promise((resolve) => {
      release = resolve;
    });
  const pending = newsletter.sendNewsletter('document', 'revision', 'request');
  session.changeSession();
  session.saveTokens({ accessToken: 'other', refreshToken: 'other-refresh' });
  release(Response.json({ error: { message: 'Expired' } }, { status: 401 }));
  await assert.rejects(pending, /session changed/i);
});
