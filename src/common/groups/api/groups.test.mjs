import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server, api;
const originalFetch = globalThis.fetch;
const originalStorage = globalThis.sessionStorage;
const group = {
  id: 'group/id',
  slug: 'group',
  name: 'Group',
  tagline: 'Together',
  description: 'Community',
  leader: '',
  activities: '',
  access: '',
  image: null,
  audience: null,
  hue: null,
};

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000';
  globalThis.sessionStorage = {
    getItem: () => JSON.stringify({ accessToken: 'access', refreshToken: 'refresh' }),
  };
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  });
  api = await server.ssrLoadModule('/src/common/groups/api/groups.ts');
});

after(async () => {
  globalThis.fetch = originalFetch;
  globalThis.sessionStorage = originalStorage;
  await server?.close();
});

test('group management preserves legacy fields and uses authenticated API routes', async () => {
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, ...options });
    const data =
      url.endsWith('/groups') && options.method === 'GET'
        ? [group]
        : options.method === 'PATCH'
          ? group
          : null;
    return new Response(JSON.stringify({ data }), { status: 200 });
  };
  assert.deepEqual(await api.listGroups(), [group]);
  const values = {
    name: 'Group',
    tagline: 'Together',
    description: 'Community',
    leader: '',
    activities: '',
    access: '',
    image: '',
    audience: '',
    hue: '',
    allowRota: false,
    isPrivate: false,
    gender: '',
  };
  assert.equal(api.groupFormSchema(group).safeParse(values).success, true);
  assert.equal(api.groupFormSchema(null).safeParse(values).success, false);
  await api.saveGroup({ ...values, tagline: 'New' }, group);
  await api.archiveGroup(group.id);
  await api.addGroupMember(group.id, 'member/id');
  await api.removeGroupMember(group.id, 'member/id');
  await api.resolveGroupRequest(group.id, 'member/id', true);
  await api.resolveGroupRequest(group.id, 'member/id', false);
  assert.ok(requests.every((request) => request.headers.Authorization === 'Bearer access'));
  assert.equal(requests[1].url, 'http://localhost:3000/groups/group%2Fid');
  assert.deepEqual(JSON.parse(requests[1].body), { tagline: 'New' });
  assert.equal(requests[2].method, 'DELETE');
  assert.equal(requests[3].url, 'http://localhost:3000/groups/group%2Fid/members/member%2Fid');
  assert.equal(requests[3].method, 'PUT');
  assert.equal(requests[4].method, 'DELETE');
  assert.equal(
    requests[5].url,
    'http://localhost:3000/groups/group%2Fid/requests/member%2Fid/approve',
  );
  assert.equal(requests[5].method, 'POST');
  assert.equal(requests[6].method, 'DELETE');
});

test('group requests propagate server errors', async () => {
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        error: { message: 'Resolve join requests before changing access' },
      }),
      { status: 409 },
    );
  await assert.rejects(api.archiveGroup('group'), {
    status: 409,
    message: 'Resolve join requests before changing access',
  });
});

test('a new group needs a name, tagline, description and membership, but not a leader or activities', () => {
  const values = {
    name: 'Choir',
    tagline: 'We sing',
    description: 'Sunday worship team',
    leader: '',
    activities: '',
    image: '',
    audience: '',
    hue: '',
    access: 'open',
    allowRota: false,
    isPrivate: false,
    gender: '',
  };
  const schema = api.groupFormSchema(null);
  assert.equal(schema.safeParse(values).success, true);
  const missing = schema.safeParse({ ...values, name: '', access: '' });
  assert.deepEqual(missing.error.issues.map((issue) => issue.path[0]).sort(), ['access', 'name']);
});
