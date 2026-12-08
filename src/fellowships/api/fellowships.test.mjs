import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server;
let api;
const originalFetch = globalThis.fetch;
const originalStorage = globalThis.sessionStorage;
let token = null;

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000';
  globalThis.sessionStorage = {
    getItem: () => token && JSON.stringify({ accessToken: token, refreshToken: 'refresh' }),
  };
  server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
  });
  api = {
    ...(await server.ssrLoadModule('/src/fellowships/api/fellowships.ts')),
    ...(await server.ssrLoadModule('/src/fellowships/api/manuals.ts')),
  };
});

after(async () => {
  globalThis.fetch = originalFetch;
  globalThis.sessionStorage = originalStorage;
  await server?.close();
});

test('public search and paginated threaded wall use the backend contract', async () => {
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, ...options });
    return new Response(
      JSON.stringify({
        message: 'Success',
        data: { items: [], nextCursor: null },
      }),
      { status: 200 },
    );
  };
  token = null;
  await api.listFellowships(' North & West ', 'next page');
  await api.getFellowshipWall('group/id', 'next page');
  await api.getFellowshipReplies('group/id', 'post/id', 'next page');
  assert.equal(
    requests[0].url,
    'http://localhost:3000/fellowships?area=North+%26+West&cursor=next+page',
  );
  assert.equal(requests[0].headers.Authorization, undefined);
  assert.equal(
    requests[1].url,
    'http://localhost:3000/fellowships/group%2Fid/posts?cursor=next%20page',
  );
  assert.equal(
    requests[2].url,
    'http://localhost:3000/fellowships/group%2Fid/posts/post%2Fid/replies?cursor=next%20page',
  );
  assert.equal(requests[2].headers.Authorization, undefined);
});

test('the fellowship list is sent signed in when there is a session', async () => {
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, ...options });
    return new Response(
      JSON.stringify({ message: 'Success', data: { items: [], nextCursor: null } }),
      { status: 200 },
    );
  };
  token = 'access';
  await api.listFellowships('', undefined);
  token = null;
  assert.equal(requests[0].url, 'http://localhost:3000/fellowships');
  assert.equal(requests[0].headers.Authorization, 'Bearer access');
});

test('reply pages preserve chronological order and deduplicate newly submitted replies', () => {
  const reply = (id, createdAt) => ({ id, createdAt });
  const early = reply('a', '2026-01-01T00:00:00.000Z');
  const late = reply('c', '2026-01-03T00:00:00.000Z');
  const middle = reply('b', '2026-01-02T00:00:00.000Z');
  assert.deepEqual(api.mergeReplies([early, late], [middle, late]), [early, middle, late]);
  assert.deepEqual(
    api.mergeReplies([reply('b', early.createdAt)], [early]).map((item) => item.id),
    ['a', 'b'],
  );
});

test('member actions use bearer credentials, correct routes and content payloads', async () => {
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, ...options });
    return new Response(JSON.stringify({ message: 'Success', data: null }), {
      status: 200,
    });
  };
  token = 'access';
  await api.getMeetingLocation('group');
  await api.createFellowshipPost('group', 'Hello');
  await api.createFellowshipPost('group', 'Reply', 'post');
  await api.requestFellowshipMembership('group');
  await api.approveMembershipRequest('group', 'member');
  await api.rejectMembershipRequest('group', 'member');
  assert.ok(requests.every((request) => request.headers.Authorization === 'Bearer access'));
  assert.equal(requests[0].url, 'http://localhost:3000/fellowships/group/meeting-location');
  assert.equal(requests[1].url, 'http://localhost:3000/fellowships/group/posts');
  assert.deepEqual(JSON.parse(requests[1].body), { content: 'Hello' });
  assert.equal(requests[2].url, 'http://localhost:3000/fellowships/group/posts/post/replies');
  assert.deepEqual(JSON.parse(requests[2].body), { content: 'Reply' });
  assert.equal(requests[3].url, 'http://localhost:3000/fellowships/group/membership-requests');
  assert.equal(
    requests[4].url,
    'http://localhost:3000/fellowships/group/membership-requests/member/approve',
  );
  assert.equal(
    requests[5].url,
    'http://localhost:3000/fellowships/group/membership-requests/member',
  );
  assert.equal(requests[5].method, 'DELETE');
});

test('fellowship edits use the authenticated update endpoint and preserve an empty leader', async () => {
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, ...options });
    return new Response(JSON.stringify({ data: null }), { status: 200 });
  };
  token = 'admin-access';
  const input = { name: 'Fellowship', leaderMemberId: null };
  await api.updateFellowship('group/1', input);
  assert.equal(requests[0].url, 'http://localhost:3000/fellowships/group%2F1');
  assert.equal(requests[0].method, 'PUT');
  assert.equal(requests[0].headers.Authorization, 'Bearer admin-access');
  assert.deepEqual(JSON.parse(requests[0].body), input);
});

test('API failures remain errors rather than successful member actions', async () => {
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ error: { message: 'Members only' } }), {
      status: 403,
    });
  await assert.rejects(api.createFellowshipPost('group', 'Hello'), {
    status: 403,
    message: 'Members only',
  });
});

test('shared manual reads publicly and sends scoped write requests', async () => {
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, ...options });
    return new Response(JSON.stringify({ message: 'Success', data: null }), {
      status: 200,
    });
  };
  token = 'admin-access';
  const lesson = {
    title: 'Welcome',
    content: 'Shared lesson',
    startYear: 2025,
    position: 2,
  };
  await api.getManualLessons();
  await api.saveManualLesson(lesson);
  await api.saveManualLesson(lesson, 'lesson/id');
  await api.deleteManualLesson('lesson/id');
  assert.equal(requests[0].url, 'http://localhost:3000/fellowship-manual/lessons');
  assert.equal(requests[0].headers.Authorization, undefined);
  assert.equal(requests[1].method, 'POST');
  assert.equal(requests[1].headers.Authorization, 'Bearer admin-access');
  assert.deepEqual(JSON.parse(requests[1].body), lesson);
  assert.equal(requests[2].url, 'http://localhost:3000/fellowship-manual/lessons/lesson%2Fid');
  assert.equal(requests[2].method, 'PATCH');
  assert.equal(requests[3].method, 'DELETE');
  await api.getManualLessons('sunday-school');
  await api.saveManualLesson(lesson, undefined, 'sunday-school');
  assert.equal(requests[4].url, 'http://localhost:3000/sunday-school-manual/lessons');
  assert.equal(requests[5].url, 'http://localhost:3000/sunday-school-manual/lessons');
  assert.equal(requests[5].headers.Authorization, 'Bearer admin-access');
});

test('wall post deletion uses the authenticated endpoint', async () => {
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, ...options });
    return new Response(JSON.stringify({ data: null }), { status: 200 });
  };
  token = 'access';
  await api.deleteFellowshipPost('fellowship/1', 'post 2');
  assert.equal(requests[0].url, 'http://localhost:3000/fellowships/fellowship%2F1/posts/post%202');
  assert.equal(requests[0].method, 'DELETE');
  assert.equal(requests[0].headers.Authorization, 'Bearer access');
});
