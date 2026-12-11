import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server, searchAccessAccounts;
const originalFetch = globalThis.fetch;
const originalStorage = globalThis.sessionStorage;
const userId = 'c3b9e048-73ee-4e31-b639-c7b65f762cee';

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000';
  globalThis.sessionStorage = {
    getItem: () => JSON.stringify({ accessToken: 'access', refreshToken: 'refresh' }),
  };
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  });
  ({ searchAccessAccounts } = await server.ssrLoadModule('/src/admin/access/api/access.ts'));
});

after(async () => {
  globalThis.fetch = originalFetch;
  globalThis.sessionStorage = originalStorage;
  await server?.close();
});

test('account search sends the query and maps users with or without member profiles', async () => {
  let request;
  globalThis.fetch = async (url, options) => {
    request = { url, ...options };
    return new Response(
      JSON.stringify({
        data: {
          data: [
            {
              id: userId,
              email: 'alex@example.com',
              firstName: 'Alex',
              lastName: 'Member',
            },
            {
              id: '47270d66-8b2f-4fa9-8682-e7af461be3e1',
              email: 'another@example.com',
              firstName: null,
              lastName: null,
            },
          ],
          total: 25,
          page: 2,
          pageSize: 20,
          totalPages: 2,
        },
      }),
      { status: 200 },
    );
  };
  const result = await searchAccessAccounts('alex & sam', 2);
  assert.equal(
    request.url,
    'http://localhost:3000/access/users?search=alex+%26+sam&page=2&pageSize=25',
  );
  assert.equal(request.headers.Authorization, 'Bearer access');
  assert.deepEqual(result, {
    accounts: [
      { id: userId, email: 'alex@example.com', name: 'Alex Member' },
      {
        id: '47270d66-8b2f-4fa9-8682-e7af461be3e1',
        email: 'another@example.com',
        name: 'Name not provided',
      },
    ],
    page: 2,
    totalPages: 2,
  });
});

test('an empty search lists members and includes their current access', async () => {
  let url;
  globalThis.fetch = async (target) => {
    url = String(target);
    return new Response(
      JSON.stringify({
        data: {
          data: [
            {
              id: userId,
              email: 'alex@example.com',
              firstName: 'Alex',
              lastName: 'Member',
              role: 'admin',
              permissionProfiles: ['Content editor'],
            },
          ],
          total: 1,
          page: 1,
          pageSize: 25,
          totalPages: 1,
        },
      }),
      { status: 200 },
    );
  };
  const result = await searchAccessAccounts('  ', 1);
  assert.equal(url, 'http://localhost:3000/access/users?page=1&pageSize=25');
  assert.deepEqual(result.accounts, [
    {
      id: userId,
      email: 'alex@example.com',
      name: 'Alex Member',
      role: 'admin',
      permissionProfiles: ['Content editor'],
    },
  ]);
});

test('account search rejects malformed results and surfaces permission errors', async () => {
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ data: { data: [], page: 1 } }), {
      status: 200,
    });
  await assert.rejects(searchAccessAccounts('alex', 1));
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ error: { message: 'Access denied' } }), {
      status: 403,
    });
  await assert.rejects(searchAccessAccounts('alex', 1), {
    status: 403,
    message: 'Access denied',
  });
});
