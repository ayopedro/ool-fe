import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from '../test/render.mjs';
import { MemoryRouter } from 'react-router-dom';
import { createServer } from 'vite';

let server;
let ContentProvider;
let initialContent;
let Events;
let Visit;
let Declarations;
let Testimony;
let Editorial;
let Groups;

before(async () => {
  delete process.env.VITE_SANITY_PROJECT_ID;
  delete process.env.VITE_SANITY_DATASET;
  server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  ({ ContentProvider } = await server.ssrLoadModule('/src/common/content/ContentContext.tsx'));
  ({ initialContent } = await server.ssrLoadModule('/src/common/content/seed.ts'));
  ({ Events } = await server.ssrLoadModule('/src/website/pages/Events.tsx'));
  ({ Visit } = await server.ssrLoadModule('/src/website/pages/Visit.tsx'));
  ({ Declarations } = await server.ssrLoadModule('/src/website/pages/Declarations.tsx'));
  ({ Testimony } = await server.ssrLoadModule('/src/website/pages/Testimony.tsx'));
  ({ Editorial } = await server.ssrLoadModule('/src/website/pages/Editorial.tsx'));
  ({ Groups } = await server.ssrLoadModule('/src/common/groups/pages/Groups.tsx'));
});

after(async () => {
  await server?.close();
});

function render(component, path = '/') {
  return renderToStaticMarkup(
    React.createElement(
      MemoryRouter,
      { initialEntries: [path] },
      React.createElement(ContentProvider, null, component),
    ),
  );
}

test('fallbacks contain no sample editorial or resources', () => {
  for (const section of ['pastorDesk', 'devotionals', 'hymns', 'declarations']) {
    assert.deepEqual(initialContent[section], []);
  }
  assert.deepEqual(initialContent.posts, [], 'articles come only from the content studio');
  assert.deepEqual(initialContent.messages, [], 'messages come only from the content studio');
  assert.ok(
    initialContent.events.some((event) => event.id === 'easter-2026'),
    'previously published church events remain available',
  );
  assert.ok(initialContent.services.length > 0, 'church service information remains available');
});

test('community content loads by default while unconfigured editorial content shows empty states', () => {
  const events = render(React.createElement(Events));
  assert.match(events, /Loading events/);
  assert.match(events, /Loading announcements/);
  const declarations = render(React.createElement(Declarations));
  assert.match(declarations, /Open the hymn book/);
  assert.match(declarations, /declarations will appear here/);
  assert.doesNotMatch(declarations, /Lorem ipsum|example declaration|Amazing Grace/i);
  for (const kind of ['pastorDesk', 'devotionals']) {
    assert.doesNotMatch(
      render(React.createElement(Editorial, { kind })),
      /Lorem ipsum|\(sample\)/i,
    );
  }
  assert.match(render(React.createElement(Groups)), /Loading groups/);
});

test('testimony page directs visitors to sign up or share through the portal', () => {
  const html = render(React.createElement(Testimony));
  assert.match(html, /Share your testimony/);
  assert.match(html, /href="\/signup"/);
  assert.match(html, /Already have an account\? Sign in to share/);
  assert.match(html, /reviews each story before it is published/);
  assert.match(html, /href="\/portal\/testimony"/);
  assert.match(html, /Loading testimonies/);
});

test('new-tab links show an icon and retain a screen-reader announcement', () => {
  const html = render(React.createElement(Visit));
  const link = html.match(/<a[^>]*>Get directions[\s\S]*?<\/a>/)?.[0];
  assert.ok(link);
  assert.match(link, /<svg[^>]*aria-hidden="true"/);
  assert.match(link, /<span class="sr-only"> \(opens in a new tab\)<\/span>/);
});

test('group directory prompts appear on the public site but not in the portal', () => {
  const publicPage = render(React.createElement(Groups), '/groups');
  const portalPage = render(React.createElement(Groups), '/portal/groups');
  for (const prompt of [/Looking for a place to serve\?/, /Looking for a local gathering\?/]) {
    assert.match(publicPage, prompt);
    assert.doesNotMatch(portalPage, prompt);
  }
  assert.match(publicPage, /href="\/departments"/);
  assert.match(publicPage, /href="\/fellowships"/);
  assert.match(portalPage, /Our groups/);
});
