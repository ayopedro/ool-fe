import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server, panels;

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  });
  panels = await server.ssrLoadModule('/src/admin/dashboard/overviewPanels.ts');
});

after(async () => {
  await server?.close();
});

const nothing = {
  members: null,
  engagement: null,
  attention: [],
  activity: null,
  trivia: null,
  upcomingEvents: null,
  celebrations: null,
  recentActivity: null,
  announcements: null,
};

test('an admin without any panel permissions has nothing to show', () => {
  assert.equal(panels.hasAnyPanel(nothing), false);
});

test('any one permitted panel is enough', () => {
  const trivia = { answeredToday: 0, correctToday: 0, playersThisWeek: 0 };
  assert.equal(panels.hasAnyPanel({ ...nothing, trivia }), true);
  assert.equal(panels.hasAnyPanel({ ...nothing, announcements: [] }), true);
  assert.equal(
    panels.hasAnyPanel({
      ...nothing,
      attention: [{ key: 'x', label: 'X', count: 0, href: '/admin' }],
    }),
    true,
  );
});
