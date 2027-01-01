import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from '../test/render.mjs';
import { MemoryRouter } from 'react-router-dom';
import { createServer } from 'vite';

let server;
let api;
let AuthContext;
let RecognitionFeedback;
let FeedbackStaff;
let hasAdminScope;
let PortalLayout;
let NotificationTarget;
let AppRoutes;
let notificationsApi;
const originalFetch = globalThis.fetch;

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000';
  server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  api = await server.ssrLoadModule('/src/common/recognition-feedback/api/recognition-feedback.ts');
  ({ AuthContext } = await server.ssrLoadModule('/src/common/auth/useAuth.ts'));
  ({ hasAdminScope } = await server.ssrLoadModule('/src/common/auth/permissions.ts'));
  ({ RecognitionFeedback } = await server.ssrLoadModule(
    '/src/connect/recognition-feedback/pages/RecognitionFeedback.tsx',
  ));
  ({ FeedbackStaff } = await server.ssrLoadModule(
    '/src/connect/recognition-feedback/pages/FeedbackStaff.tsx',
  ));
  ({ PortalLayout } = await server.ssrLoadModule('/src/connect/layouts/PortalLayout.tsx'));
  ({ NotificationTarget } = await server.ssrLoadModule(
    '/src/connect/notifications/components/NotificationTarget.tsx',
  ));
  ({ AppRoutes } = await server.ssrLoadModule('/src/App.tsx'));
  notificationsApi = await server.ssrLoadModule('/src/connect/notifications/api/notifications.ts');
});

after(async () => {
  globalThis.fetch = originalFetch;
  await server?.close();
});

const memberId = 'c06bc997-4f20-4e88-b597-0c3f74843b64';
const groupId = '4bc55344-26ac-4f15-9c18-26652b0b8634';
const recognitionId = '0b6768a1-9cbd-42d7-aeaa-092b36b8d5fa';
const user = (role, scopes = []) => ({
  id: 'user-id',
  email: 'user@example.com',
  role,
  scopes,
  profile: null,
});

function render(Component, currentUser) {
  return renderToStaticMarkup(
    React.createElement(
      AuthContext.Provider,
      { value: { user: currentUser, loading: false, error: null } },
      React.createElement(MemoryRouter, null, React.createElement(Component)),
    ),
  );
}

function renderPath(path, currentUser) {
  return renderToStaticMarkup(
    React.createElement(
      AuthContext.Provider,
      { value: { user: currentUser, loading: false, error: null } },
      React.createElement(MemoryRouter, { initialEntries: [path] }, React.createElement(AppRoutes)),
    ),
  );
}

function response(data, status = 200) {
  return new Response(JSON.stringify({ message: 'ok', data }), { status });
}

test('submission schemas validate content and self-declared named attribution', () => {
  assert.equal(
    api.recognitionSubmissionSchema.safeParse({
      content: '   ',
      anonymous: true,
      recipients: [{ type: 'MEMBER', id: memberId }],
    }).success,
    false,
  );
  // Signed-in members are named from their profile, so authorName may be left out.
  assert.equal(
    api.recognitionSubmissionSchema.safeParse({
      content: 'Well done',
      anonymous: false,
      recipients: [{ type: 'GROUP', id: groupId }],
    }).success,
    true,
  );
  assert.equal(
    api.recognitionSubmissionSchema.safeParse({
      content: 'Well done',
      anonymous: false,
      recipients: [{ type: 'DEPARTMENT', id: groupId }],
      authorName: '  ',
    }).success,
    false,
  );
  assert.deepEqual(
    api.recognitionSubmissionSchema.parse({
      content: ' Great work ',
      anonymous: true,
      recipients: [{ type: 'MEMBER', id: memberId }],
      authorName: 'not sent',
    }),
    { content: 'Great work', anonymous: true, recipients: [{ type: 'MEMBER', id: memberId }] },
  );
  assert.deepEqual(
    api.feedbackSubmissionSchema.parse({
      content: ' Thank you ',
      anonymous: false,
      authorName: '  Sam  ',
    }),
    { content: 'Thank you', anonymous: false, authorName: 'Sam' },
  );
  assert.equal(
    api.feedbackSubmissionSchema.safeParse({ content: 'x'.repeat(5001), anonymous: true }).success,
    false,
  );
});

test('recipient lookups parse member data and use the agreed endpoint', async () => {
  const calls = [];
  globalThis.fetch = async (target, options) => {
    calls.push({ target: String(target), options });
    return response({
      items: [
        { id: memberId, firstName: 'Alex', lastName: 'Member', email: 'private@example.com' },
      ],
      nextOffset: null,
    });
  };
  assert.equal((await api.searchRecognitionRecipients('  Al  ')).items[0].firstName, 'Alex');
  assert.match(calls[0].target, /recognitions\/recipients\?q=Al&offset=0&limit=25$/);
  await assert.rejects(api.searchRecognitionRecipients('a'), /at least two characters/);
});

test('public recognition projections exclude account identity and support deep links', async () => {
  const calls = [];
  const record = {
    id: recognitionId,
    content: 'Thank you for serving.',
    authorName: null,
    recipient: { type: 'GROUP', id: groupId, name: 'Welcome team' },
    createdAt: '2026-11-28T10:00:00.000Z',
    author: { id: 'must-not-be-exposed', email: 'private@example.com' },
  };
  globalThis.fetch = async (target) => {
    calls.push(String(target));
    return response(
      String(target).includes('/recognitions?') ? { items: [record], nextOffset: null } : record,
    );
  };
  const page = await api.getRecognitions();
  assert.deepEqual(page.items[0], {
    id: recognitionId,
    content: record.content,
    authorName: null,
    recipient: record.recipient,
    // Older answers without a list name their one recipient.
    recipients: [record.recipient],
    canEdit: false,
    canAddRecipients: false,
    canDelete: false,
    createdAt: record.createdAt,
  });
  assert.deepEqual(await api.getRecognition(recognitionId), page.items[0]);
  assert.equal(calls[0], 'http://localhost:3000/recognitions?offset=0&limit=25');
  await api.getRecognitions(25, 'received');
  assert.equal(calls[2], 'http://localhost:3000/recognitions?offset=25&limit=25&view=received');
  assert.equal(calls[1], `http://localhost:3000/recognitions/${recognitionId}`);
});

test('anonymous submissions omit names and account identity; named submissions send the self-declared name', async () => {
  const calls = [];
  const record = {
    id: recognitionId,
    content: 'Great work',
    authorName: null,
    recipient: { type: 'MEMBER', id: memberId, name: 'Alex Member' },
    createdAt: '2026-11-28T10:00:00.000Z',
  };
  globalThis.fetch = async (target, options) => {
    calls.push(JSON.parse(options.body));
    return String(target).endsWith('/recognitions') ? response(record, 201) : response(null, 202);
  };
  assert.deepEqual(
    await api.submitRecognition({
      content: 'Great work',
      anonymous: true,
      recipients: [{ type: 'MEMBER', id: memberId }],
    }),
    {
      ...record,
      recipients: [record.recipient],
      canEdit: false,
      canAddRecipients: false,
      canDelete: false,
    },
  );
  await api.submitFeedback({
    content: 'A suggestion',
    anonymous: false,
    authorName: 'Community visitor',
  });
  assert.deepEqual(calls[0], {
    content: 'Great work',
    anonymous: true,
    recipients: [{ type: 'MEMBER', id: memberId }],
  });
  assert.deepEqual(calls[1], {
    content: 'A suggestion',
    anonymous: false,
    authorName: 'Community visitor',
  });
  assert.equal(
    calls.some((body) => 'accountId' in body || 'userId' in body),
    false,
  );
});

test('private feedback access requires the admin feedback:read scope and uses the protected endpoint', async () => {
  assert.equal(hasAdminScope(user('admin', ['feedback:read']), 'feedback:read'), true);
  assert.equal(hasAdminScope(user('admin'), 'feedback:read'), false);
  assert.equal(hasAdminScope(user('member', ['feedback:read']), 'feedback:read'), false);
  const superAdmin = { ...user('admin'), isSuperAdmin: true };
  assert.equal(hasAdminScope(superAdmin, 'feedback:read'), true);
  for (const account of [null, user('member', ['feedback:read']), user('admin')]) {
    assert.match(render(FeedbackStaff, account), /do not have permission/);
    assert.doesNotMatch(render(PortalLayout, account), /href="\/portal\/feedback"/);
  }
  assert.match(render(FeedbackStaff, user('admin', ['feedback:read'])), /Feedback inbox/);
  assert.match(render(PortalLayout, user('admin', ['feedback:read'])), /href="\/portal\/feedback"/);
  assert.match(render(FeedbackStaff, superAdmin), /Feedback inbox/);
  assert.match(render(PortalLayout, superAdmin), /href="\/portal\/feedback"/);

  let url;
  const result = await api.getFeedback(async (path, method) => {
    url = `${method} ${path}`;
    return {
      items: [
        {
          id: recognitionId,
          content: 'Private note',
          authorName: null,
          createdAt: '2026-11-28',
          userId: 'private',
        },
      ],
      nextOffset: null,
    };
  });
  assert.equal(url, 'GET feedback?offset=0&limit=25');
  assert.deepEqual(result.items[0], {
    id: recognitionId,
    content: 'Private note',
    authorName: null,
    createdAt: '2026-11-28',
  });
});

test('recognition lives in the member portal while protecting the staff inbox and allow recognition mute preferences', async () => {
  assert.doesNotMatch(renderPath('/recognition-feedback', null), /Recognise someone/);
  assert.doesNotMatch(renderPath(`/recognitions/${recognitionId}`, null), /Loading recognition/);
  assert.equal(renderPath('/portal/recognition-feedback', null), '');
  assert.match(renderPath('/portal/recognition-feedback', user('member')), /Recognise someone/);
  assert.match(
    renderPath(`/portal/recognitions/${recognitionId}`, user('member')),
    /Loading recognition/,
  );
  assert.match(renderPath('/portal', user('member')), /href="\/portal\/recognition-feedback"/);
  assert.equal(renderPath('/portal/feedback', null), '');
  assert.match(renderPath('/portal/feedback', user('admin')), /do not have permission/);
  assert.match(renderPath('/portal/feedback', user('admin', ['feedback:read'])), /Feedback inbox/);
  assert.match(
    renderPath('/portal/feedback', { ...user('admin'), isSuperAdmin: true }),
    /Feedback inbox/,
  );

  let request;
  const previousSessionStorage = globalThis.sessionStorage;
  globalThis.sessionStorage = {
    getItem: () => JSON.stringify({ accessToken: 'access-token', refreshToken: 'refresh-token' }),
    setItem: () => {},
    removeItem: () => {},
  };
  globalThis.fetch = async (target, options) => {
    request = { target: String(target), options };
    return response({ mutedTypes: ['RECOGNITION'], mutedFellowshipIds: [] });
  };
  try {
    await notificationsApi.setNotificationTypeMuted('RECOGNITION', true);
  } finally {
    if (previousSessionStorage === undefined) delete globalThis.sessionStorage;
    else globalThis.sessionStorage = previousSessionStorage;
  }
  assert.equal(request.target, 'http://localhost:3000/notifications/preferences/types/RECOGNITION');
  assert.deepEqual(JSON.parse(request.options.body), { muted: true });
});

test('portal page presents both submission paths and notification links open the recognition', () => {
  const html = render(RecognitionFeedback, null);
  assert.match(html, /Recognition &amp; feedback/);
  // The forms open in modals from these buttons.
  assert.match(html, /Recognise someone/);
  assert.match(html, /Share feedback/);
  assert.match(html, /role="tablist"/);
  assert.match(html, />Given</);
  assert.match(html, />Received</);
  assert.doesNotMatch(html, /Share anonymously/);
  const target = renderToStaticMarkup(
    React.createElement(
      MemoryRouter,
      null,
      React.createElement(NotificationTarget, {
        target: { kind: 'RECOGNITION', id: recognitionId },
      }),
    ),
  );
  assert.match(target, new RegExp(`href="/portal/recognitions/${recognitionId}"`));
});

test('editing a recognition (message and people), and deleting one', async () => {
  const calls = [];
  const record = {
    id: recognitionId,
    content: 'Thank you',
    authorName: null,
    recipient: { type: 'MEMBER', id: memberId, name: 'Alex Member and Welcome team' },
    recipients: [
      { type: 'MEMBER', id: memberId, name: 'Alex Member' },
      { type: 'GROUP', id: groupId, name: 'Welcome team' },
    ],
    canAddRecipients: true,
    canDelete: true,
    createdAt: '2026-11-28T10:00:00.000Z',
  };
  globalThis.fetch = async (target, options) => {
    calls.push({ target: String(target), method: options?.method, body: options?.body });
    return options?.method === 'DELETE' ? response(null) : response(record, 201);
  };
  const updated = await api.updateRecognition(recognitionId, {
    content: ' Thank you ',
    recipients: [{ type: 'GROUP', id: groupId }],
  });
  assert.equal(updated.recipients.length, 2);
  assert.equal(calls[0].method, 'PATCH');
  assert.equal(calls[0].target, `http://localhost:3000/recognitions/${recognitionId}`);
  assert.deepEqual(JSON.parse(calls[0].body), {
    content: 'Thank you',
    recipients: [{ type: 'GROUP', id: groupId }],
  });
  await assert.rejects(api.updateRecognition(recognitionId, { content: '  ', recipients: [] }));
  await api.deleteRecognition(recognitionId);
  assert.equal(calls.at(-1).method, 'DELETE');
  assert.equal(calls.at(-1).target, `http://localhost:3000/recognitions/${recognitionId}`);
});
