import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from '../test/render.mjs';
import { MemoryRouter } from 'react-router-dom';
import { createServer } from 'vite';

let server,
  counsellingSchema,
  submitCounsellingRequest,
  Counselling,
  CounsellingStaff,
  PortalLayout,
  AuthContext,
  AppRoutes;
const originalFetch = globalThis.fetch;

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000';
  server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  ({ counsellingSchema, submitCounsellingRequest } = await server.ssrLoadModule(
    '/src/common/counselling/api/counselling.ts',
  ));
  ({ Counselling } = await server.ssrLoadModule('/src/website/counselling/pages/Counselling.tsx'));
  ({ CounsellingStaff } = await server.ssrLoadModule(
    '/src/connect/counselling/pages/CounsellingStaff.tsx',
  ));
  ({ PortalLayout } = await server.ssrLoadModule('/src/connect/layouts/PortalLayout.tsx'));
  ({ AuthContext } = await server.ssrLoadModule('/src/common/auth/useAuth.ts'));
  ({ AppRoutes } = await server.ssrLoadModule('/src/App.tsx'));
});

after(async () => {
  globalThis.fetch = originalFetch;
  await server?.close();
});

function render(Component, user = null, path = '/') {
  return renderToStaticMarkup(
    React.createElement(
      AuthContext.Provider,
      { value: { user, loading: false, error: null } },
      React.createElement(MemoryRouter, { initialEntries: [path] }, React.createElement(Component)),
    ),
  );
}

const user = (role, scopes = []) => ({
  id: '1',
  email: 'staff@example.com',
  role,
  scopes,
  profile: null,
});

test('validation requires a valid email and a message, with an optional bounded name', () => {
  const valid = { email: ' person@example.com ', name: ' ', message: ' Please call me ' };
  assert.deepEqual(counsellingSchema.parse(valid), {
    email: 'person@example.com',
    name: '',
    message: 'Please call me',
  });
  assert.equal(counsellingSchema.safeParse({ ...valid, message: '  ' }).success, false);
  assert.equal(counsellingSchema.safeParse({ ...valid, email: 'not-an-email' }).success, false);
  assert.equal(counsellingSchema.safeParse({ ...valid, name: 'x'.repeat(121) }).success, false);
  assert.equal(counsellingSchema.safeParse({ ...valid, message: 'x'.repeat(2001) }).success, false);
});

test('public submission sends only supplied fields and surfaces backend errors', async () => {
  let captured;
  globalThis.fetch = async (url, options) => {
    captured = { url, ...options };
    return new Response(JSON.stringify({ message: 'Success', data: null }), { status: 202 });
  };
  await submitCounsellingRequest({
    email: ' person@example.com ',
    name: ' ',
    message: ' Please call me ',
  });
  assert.equal(captured.url, 'http://localhost:3000/counselling/requests');
  assert.equal(captured.method, 'POST');
  assert.equal(captured.headers.Authorization, undefined);
  assert.deepEqual(JSON.parse(captured.body), {
    email: 'person@example.com',
    message: 'Please call me',
  });
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ error: { message: 'Too many requests' } }), { status: 429 });
  await assert.rejects(
    submitCounsellingRequest({ email: 'person@example.com', name: '', message: 'Hello' }),
    { status: 429 },
  );
});

test('public form has associated labels, a required message and urgent guidance', () => {
  const html = render(Counselling);
  assert.match(html, /Email address<input[^>]*type="email"[^>]*required/);
  assert.match(html, /Name \(optional\)<input/);
  assert.match(html, /<textarea[^>]*required[^>]*aria-describedby="counselling-message-hint"/);
  assert.match(html, /local emergency services/);
  assert.doesNotMatch(html, /immediate response|completely confidential/i);
  assert.match(render(AppRoutes, null, '/counselling'), /Request support/);
});

test('staff navigation and page require admin role and counselling access', () => {
  for (const currentUser of [user('admin'), user('member', ['counselling:read'])]) {
    assert.doesNotMatch(render(PortalLayout, currentUser), /href="\/portal\/counselling"/);
    assert.match(render(CounsellingStaff, currentUser), /do not have permission/);
  }
  for (const authorised of [
    user('admin', ['counselling:read']),
    { ...user('admin'), isSuperAdmin: true },
    { ...user('admin', ['counselling:read']), isSuperAdmin: true },
  ]) {
    assert.match(render(PortalLayout, authorised), /href="\/portal\/counselling"/);
    assert.match(render(PortalLayout, authorised), /href="\/portal\/testimony"/);
    assert.match(render(CounsellingStaff, authorised), /Loading requests/);
    assert.match(render(AppRoutes, authorised, '/portal/counselling'), /Counselling requests/);
    assert.match(render(AppRoutes, authorised, '/portal/testimony'), /Share your testimony/);
  }
});
