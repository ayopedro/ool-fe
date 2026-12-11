import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from '../test/render.mjs';
import { MemoryRouter } from 'react-router-dom';
import { createServer } from 'vite';

let server,
  api,
  AuthContext,
  SubmitTestimony,
  AdminTestimonies,
  canSeeAdminLink,
  ConfirmationProvider;
const originalFetch = globalThis.fetch;

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000';
  server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  api = await server.ssrLoadModule('/src/common/testimonies/api/testimonies.ts');
  ({ AuthContext } = await server.ssrLoadModule('/src/common/auth/useAuth.ts'));
  ({ SubmitTestimony } = await server.ssrLoadModule(
    '/src/connect/testimonies/pages/SubmitTestimony.tsx',
  ));
  ({ AdminTestimonies } = await server.ssrLoadModule(
    '/src/admin/testimonies/pages/AdminTestimonies.tsx',
  ));
  ({ canSeeAdminLink } = await server.ssrLoadModule('/src/common/auth/navigationAccess.ts'));
  ({ ConfirmationProvider } = await server.ssrLoadModule(
    '/src/common/components/Confirmation.tsx',
  ));
});

after(async () => {
  globalThis.fetch = originalFetch;
  await server?.close();
});

const user = (role, scopes = [], profile = { firstName: 'Test', lastName: 'Member' }) => ({
  id: '1',
  email: 'test@example.com',
  role,
  scopes,
  profile,
});
function render(Component, currentUser) {
  return renderToStaticMarkup(
    React.createElement(
      AuthContext.Provider,
      { value: { user: currentUser, loading: false, error: null } },
      React.createElement(
        ConfirmationProvider,
        null,
        React.createElement(MemoryRouter, null, React.createElement(Component)),
      ),
    ),
  );
}

test('submission validation rejects blank and oversized stories and trims valid content', () => {
  assert.equal(api.testimonySchema.safeParse({ content: '   ', anonymous: true }).success, false);
  assert.equal(
    api.testimonySchema.safeParse({ content: 'x'.repeat(5001), anonymous: true }).success,
    false,
  );
  assert.deepEqual(api.testimonySchema.parse({ content: ' story ', anonymous: false }), {
    content: 'story',
    anonymous: false,
  });
});

test('public endpoint only exposes public fields and reports malformed results', async () => {
  let url;
  globalThis.fetch = async (target) => {
    url = target;
    return new Response(
      JSON.stringify({
        data: [
          {
            id: '1',
            content: 'Story',
            authorName: null,
            createdAt: '2026-01-01',
            author: { firstName: 'Private' },
          },
        ],
      }),
    );
  };
  assert.deepEqual(await api.getPublicTestimonies(), [
    { id: '1', content: 'Story', authorName: null, createdAt: '2026-01-01' },
  ]);
  assert.equal(url, 'http://localhost:3000/testimonies');
  globalThis.fetch = async () => new Response(JSON.stringify({ data: [{ content: 'Story' }] }));
  await assert.rejects(api.getPublicTestimonies());
});

test('submission explains the profile requirement and anonymous review', () => {
  const missingProfile = render(SubmitTestimony, user('member', [], null));
  assert.match(missingProfile, /member profile is required/);
  assert.match(missingProfile, /href="\/portal\/profile"/);
  const html = render(SubmitTestimony, user('member'));
  assert.match(html, /name is visible to the review team/);
  assert.match(html, /Share anonymously/);
  assert.match(html, /Submit for review/);
});

test('moderation navigation and page require admin role and scope', () => {
  for (const account of [null, user('member', ['testimonies:moderate']), user('admin')]) {
    assert.equal(canSeeAdminLink('/admin/testimonies', account), false);
    assert.match(render(AdminTestimonies, account), /permission are required/);
  }
  assert.equal(
    canSeeAdminLink('/admin/testimonies', user('admin', ['testimonies:moderate'])),
    true,
  );
  assert.match(
    render(AdminTestimonies, user('admin', ['testimonies:moderate'])),
    /Awaiting review/,
  );
  const superAdmin = { ...user('admin'), isSuperAdmin: true };
  assert.equal(canSeeAdminLink('/admin/testimonies', superAdmin), true);
  assert.match(render(AdminTestimonies, superAdmin), /Awaiting review/);
});
