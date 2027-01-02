import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from '../test/render.mjs';
import { MemoryRouter } from 'react-router-dom';
import { createServer } from 'vite';

let server;
let canSeeAdminLink;
let hasAdminScope;
let AuthContext;
let AdminLayout;
let PortalLayout;
let SiteNavigation;
let SiteLayout;
let NotificationTarget;
let Login;
let AppRoutes;
let FellowshipDirectory;
let ConfirmationProvider;

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  ({ canSeeAdminLink } = await server.ssrLoadModule('/src/common/auth/navigationAccess.ts'));
  ({ hasAdminScope } = await server.ssrLoadModule('/src/common/auth/permissions.ts'));
  ({ AuthContext } = await server.ssrLoadModule('/src/common/auth/useAuth.ts'));
  ({ AdminLayout } = await server.ssrLoadModule('/src/admin/layouts/AdminLayout.tsx'));
  ({ PortalLayout } = await server.ssrLoadModule('/src/connect/layouts/PortalLayout.tsx'));
  ({ SiteNavigation } = await server.ssrLoadModule('/src/website/layouts/SiteNavigation.tsx'));
  ({ SiteLayout } = await server.ssrLoadModule('/src/website/layouts/SiteLayout.tsx'));
  ({ NotificationTarget } = await server.ssrLoadModule(
    '/src/connect/notifications/components/NotificationTarget.tsx',
  ));
  ({ Login } = await server.ssrLoadModule('/src/connect/auth/pages/Login.tsx'));
  ({ AppRoutes } = await server.ssrLoadModule('/src/App.tsx'));
  ({ FellowshipDirectory } = await server.ssrLoadModule(
    '/src/common/fellowships/pages/Fellowships.tsx',
  ));
  ({ ConfirmationProvider } = await server.ssrLoadModule(
    '/src/common/components/Confirmation.tsx',
  ));
});

after(async () => {
  await server?.close();
});

const user = (role, scopes = []) => ({
  id: '1',
  email: 'user@example.com',
  role,
  scopes,
  profile: null,
});

function render(Component, currentUser, loading = false) {
  return renderToStaticMarkup(
    React.createElement(
      AuthContext.Provider,
      { value: { user: currentUser, loading, error: null } },
      React.createElement(
        ConfirmationProvider,
        null,
        React.createElement(MemoryRouter, null, React.createElement(Component)),
      ),
    ),
  );
}

test('admin links use effective scopes and the backend role and OR requirements', () => {
  for (const scope of ['member:read', 'member:manage']) {
    assert.equal(canSeeAdminLink('/admin/members', user('admin', [scope])), true);
    assert.equal(canSeeAdminLink('/admin', user('admin', [scope])), true);
    assert.equal(canSeeAdminLink('/admin/members', user('member', [scope])), false);
  }
  assert.equal(canSeeAdminLink('/admin/members', user('admin', ['member:edit'])), false);
  assert.equal(
    canSeeAdminLink('/admin/fellowship-manual', user('admin', ['manuals:manage'])),
    true,
  );
  assert.equal(
    canSeeAdminLink('/admin/sunday-school/manual', user('member', ['manuals:manage'])),
    false,
  );
  assert.equal(canSeeAdminLink('/admin/newsletter', user('admin', ['newsletter:send'])), true);
  assert.equal(canSeeAdminLink('/admin/newsletter', null), false);
  assert.equal(canSeeAdminLink('/admin/bulletins', user('admin', ['bulletins:write'])), true);
  assert.equal(canSeeAdminLink('/admin/bulletins', user('admin')), false);
  assert.equal(canSeeAdminLink('/admin/devotionals', user('admin', ['devotionals:manage'])), true);
  assert.equal(canSeeAdminLink('/admin/devotionals', user('admin')), false);
  assert.equal(canSeeAdminLink('/admin/bulletins', user('member', ['bulletins:write'])), false);
});

test('only an explicitly identified super admin receives all scopes', () => {
  const superAdmin = { ...user('admin'), isSuperAdmin: true };
  for (const path of [
    '/admin',
    '/admin/members',
    '/admin/fellowship-manual',
    '/admin/sunday-school/manual',
    '/admin/newsletter',
    '/admin/testimonies',
    '/admin/events',
    '/admin/announcements',
  ]) {
    assert.equal(canSeeAdminLink(path, superAdmin), true, path);
  }
  const html = render(AdminLayout, superAdmin);
  assert.match(html, /href="\/admin\/members"/);
  assert.match(html, /href="\/admin\/events"/);
  assert.match(html, /href="\/admin\/access"/);
  assert.match(html, /href="\/admin\/audit"/);
  assert.equal(hasAdminScope(superAdmin, 'future:scope'), true);
  assert.equal(hasAdminScope(superAdmin, 'counselling:read'), true);
  assert.equal(
    hasAdminScope({ ...superAdmin, scopes: ['counselling:read'] }, 'counselling:read'),
    true,
  );
  for (const account of [
    user('admin'),
    { ...user('admin'), isSuperAdmin: false },
    { ...user('member'), isSuperAdmin: true },
    null,
  ]) {
    assert.equal(hasAdminScope(account, 'future:scope'), false);
    assert.equal(canSeeAdminLink('/admin/events', account), false);
  }
  assert.equal(hasAdminScope(user('admin', ['events:write']), 'events:write'), true);
});

test('the families page needs View families and children, which member permissions do not give', () => {
  assert.equal(canSeeAdminLink('/admin/families', user('admin', ['children:read'])), true);
  assert.equal(canSeeAdminLink('/admin/families', user('admin', ['member:manage'])), false);
  assert.equal(canSeeAdminLink('/admin/families', user('member', ['children:read'])), false);
});

test('admin navigation hides restricted and preview-only destinations', () => {
  for (const [currentUser, loading] of [
    [null, false],
    [user('admin', ['member:read', 'manuals:manage']), true],
    [user('member', ['member:read', 'manuals:manage']), false],
  ]) {
    const html = render(AdminLayout, currentUser, loading);
    assert.doesNotMatch(html, /href="\/admin\/members"/);
    assert.doesNotMatch(html, /href="\/admin\/fellowship-manual"/);
    assert.doesNotMatch(html, /href="\/admin\/events"/);
    assert.doesNotMatch(html, /href="\/admin\/announcements"/);
    assert.doesNotMatch(html, /href="\/admin\/groups"/);
    assert.doesNotMatch(html, /href="\/admin\/help-bank"/);
    assert.match(html, /href="\//);
  }
  const html = render(
    AdminLayout,
    user('admin', ['member:manage', 'manuals:manage', 'access:read']),
  );
  assert.match(html, /Content &amp; communications/);
  assert.doesNotMatch(html, />Modules /);
  assert.match(html, /href="\/admin\/members"/);
  assert.match(html, /href="\/admin\/fellowship-manual"/);
  assert.match(html, /Content &amp; communications/);
  assert.match(html, /href="\/admin\/access"/);
  assert.doesNotMatch(html, /href="\/admin\/newsletter"/);
});

test('events are grouped under content and communications for authorized admins', () => {
  const html = render(AdminLayout, user('admin', ['events:write']));
  const group = html.match(/<div id="admin-modules"[\s\S]*?<\/div>/)?.[0];
  assert.ok(group);
  assert.match(group, /href="\/admin\/events"/);
  assert.equal((html.match(/href="\/admin\/events"/g) ?? []).length, 1);
  assert.doesNotMatch(render(AdminLayout, user('admin')), /href="\/admin\/events"/);
});

test('live event and announcement management links require their own scope and admin role', () => {
  for (const [path, scope] of [
    ['events', 'events:write'],
    ['announcements', 'announcements:write'],
  ]) {
    const url = `/admin/${path}`;
    assert.equal(canSeeAdminLink(url, null), false);
    assert.equal(canSeeAdminLink(url, user('member', [scope])), false);
    assert.equal(canSeeAdminLink(url, user('admin', [])), false);
    assert.equal(canSeeAdminLink(url, user('admin', [scope])), true);
    const html = render(AdminLayout, user('admin', [scope]));
    assert.ok(html.includes(`href="${url}"`));
    const other = path === 'events' ? 'announcements' : 'events';
    assert.ok(!html.includes(`href="/admin/${other}"`));
    assert.ok(!render(AdminLayout, user('admin', [scope]), true).includes(`href="${url}"`));
  }
});

test('email settings require the dedicated scope and an admin role', () => {
  const path = '/admin/email-settings';
  for (const account of [null, user('member', ['email-settings:manage']), user('admin')]) {
    assert.equal(canSeeAdminLink(path, account), false);
    assert.doesNotMatch(render(AdminLayout, account), /href="\/admin\/email-settings"/);
  }
  assert.equal(canSeeAdminLink(path, user('admin', ['email-settings:manage'])), true);
  assert.match(
    render(AdminLayout, user('admin', ['email-settings:manage'])),
    /href="\/admin\/email-settings"/,
  );
  assert.equal(canSeeAdminLink(path, { ...user('admin'), isSuperAdmin: true }), true);
  assert.doesNotMatch(
    render(AdminLayout, user('admin', ['email-settings:manage']), true),
    /href="\/admin\/email-settings"/,
  );
  const direct = (account) =>
    renderToStaticMarkup(
      React.createElement(
        AuthContext.Provider,
        { value: { user: account, loading: false, error: null } },
        React.createElement(
          MemoryRouter,
          { initialEntries: [path] },
          React.createElement(AppRoutes),
        ),
      ),
    );
  assert.match(direct(user('admin')), /email-settings:manage permission is required/);
  assert.doesNotMatch(direct(user('admin')), /Loading email settings/);
  assert.match(direct(user('admin', ['email-settings:manage'])), /Loading email settings/);
  assert.match(direct({ ...user('admin'), isSuperAdmin: true }), /Loading email settings/);
  assert.match(
    render(AdminLayout, { ...user('admin'), isSuperAdmin: true }),
    /href="\/admin\/email-settings"/,
  );
  const member = direct(user('member', ['email-settings:manage']));
  assert.match(member, /No entry/, 'members who are not admins get the no-entry page');
  assert.doesNotMatch(member, /Loading email settings/);
});

test('access and audit links require their respective read permissions', () => {
  for (const [path, scope] of [
    ['/admin/access', 'access:read'],
    ['/admin/audit', 'audit:read'],
  ]) {
    assert.equal(canSeeAdminLink(path, user('admin', [scope])), true);
    assert.equal(canSeeAdminLink(path, user('member', [scope])), false);
    assert.equal(canSeeAdminLink(path, user('admin')), false);
    assert.equal(canSeeAdminLink(path, null), false);
  }
});

test('department creation is available only to admins with the create scope', () => {
  const path = '/admin/departments';
  const renderPath = (account) =>
    renderToStaticMarkup(
      React.createElement(
        AuthContext.Provider,
        { value: { user: account, loading: false, error: null } },
        React.createElement(
          MemoryRouter,
          { initialEntries: [path] },
          React.createElement(AppRoutes),
        ),
      ),
    );
  for (const account of [null, user('member', ['departments:create']), user('admin')]) {
    assert.equal(canSeeAdminLink(path, account), false);
    assert.doesNotMatch(render(AdminLayout, account), /href="\/admin\/departments"/);
  }
  assert.match(renderPath(user('admin')), /department management permission is required/);
  assert.doesNotMatch(renderPath(user('admin')), /Create department<\/button>/);
  assert.match(renderPath(user('admin', ['departments:create'])), /Create department<\/button>/);
  for (const scope of [
    'departments:view',
    'departments:edit',
    'departments:archive',
    'departments:manage-members',
  ]) {
    assert.equal(canSeeAdminLink(path, user('admin', [scope])), true);
    assert.doesNotMatch(renderPath(user('admin', [scope])), /Create department<\/button>/);
  }
  assert.match(renderPath({ ...user('admin'), isSuperAdmin: true }), /Create department<\/button>/);
  assert.match(
    render(AdminLayout, user('admin', ['departments:create'])),
    /href="\/admin\/departments"/,
  );
  assert.equal(canSeeAdminLink(path, { ...user('admin'), isSuperAdmin: true }), true);
  assert.doesNotMatch(
    render(AdminLayout, user('admin', ['departments:create']), true),
    /href="\/admin\/departments"/,
  );
});

test('fellowships are only started from the admin panel', () => {
  for (const account of [
    null,
    user('member'),
    user('member', ['fellowships:create']),
    user('admin'),
    user('admin', ['fellowships:create']),
    { ...user('admin'), isSuperAdmin: true },
  ]) {
    assert.doesNotMatch(render(FellowshipDirectory, account), /Start a fellowship<\/button>/);
  }
  assert.equal(canSeeAdminLink('/admin/fellowships', user('admin', ['fellowships:create'])), true);
  assert.equal(canSeeAdminLink('/admin/fellowships', user('admin')), false);
  assert.equal(
    canSeeAdminLink('/admin/fellowships', user('member', ['fellowships:create'])),
    false,
  );
});

test('member navigation hides authenticated destinations when signed out or loading', () => {
  for (const [currentUser, loading] of [
    [null, false],
    [user('member'), true],
  ]) {
    const html = render(PortalLayout, currentUser, loading);
    assert.doesNotMatch(html, /href="\/portal\/notifications"/);
    assert.doesNotMatch(html, /href="\/portal\/profile"/);
    assert.doesNotMatch(html, /href="\/portal\/sunday-school"/);
    assert.doesNotMatch(html, /href="\/portal\/groups"/);
  }
  const html = render(PortalLayout, user('member'));
  assert.match(html, /href="\/portal"[^>]*>.*My feed/);
  assert.match(html, /href="\/portal\/notifications"/);
  assert.match(html, /href="\/portal\/profile"/);
  assert.match(html, /href="\/portal\/people"/);
});

test('member navigation exposes existing destinations without staff-only links', () => {
  const destinations = [
    '/portal',
    '/portal/people',
    '/portal/fellowships',
    '/portal/groups',
    '/portal/testimony',
    '/portal/recognition-feedback',
    '/portal/notifications',
    '/portal/profile',
  ];
  const html = render(PortalLayout, user('member'));
  const navigation = html.match(/<nav id="member-navigation".*?<\/nav>/)?.[0];
  assert.ok(navigation);
  for (const heading of ['Community', 'Care &amp; sharing', 'Account']) {
    assert.ok(navigation.includes(`<p>${heading}</p>`), heading);
  }
  for (const path of [
    '/portal/community',
    '/portal/events',
    '/portal/newsletter',
    '/portal/pastors-desk',
    '/portal/fellowship-manual',
    '/portal/sunday-school/manual',
    '/portal/care/counselling',
  ]) {
    assert.ok(!navigation.includes(`href="${path}"`), path);
  }
  assert.match(navigation, /href="\/"[^>]*>(?:(?!<\/a>).)*Visit the website/);
  for (const path of destinations) {
    assert.ok(navigation.includes(`href="${path}"`), path);
    const page = renderToStaticMarkup(
      React.createElement(
        AuthContext.Provider,
        { value: { user: user('member'), loading: false, error: null } },
        React.createElement(
          MemoryRouter,
          { initialEntries: [path] },
          React.createElement(AppRoutes),
        ),
      ),
    );
    assert.doesNotMatch(page, /Page not found/, path);
    assert.doesNotMatch(render(PortalLayout, null), new RegExp(`href="${path}"`), path);
    assert.doesNotMatch(
      render(PortalLayout, user('member'), true),
      new RegExp(`href="${path}"`),
      path,
    );
  }
  for (const path of ['/portal/counselling', '/portal/feedback']) {
    assert.ok(!navigation.includes(`href="${path}"`));
  }
  const staff = render(PortalLayout, user('admin', ['counselling:read', 'feedback:read']));
  assert.match(staff, /href="\/portal\/counselling"/);
  assert.match(staff, /href="\/portal\/feedback"/);
  assert.doesNotMatch(
    render(PortalLayout, user('member', ['counselling:read', 'feedback:read'])),
    /href="\/portal\/(counselling|feedback)"/,
  );
});

test('member toolbar links to the admin dashboard only when its permissions are available', () => {
  const cases = [
    [user('admin', ['member:read']), '/admin'],
    [user('admin', ['member:manage']), '/admin'],
    [{ ...user('admin'), isSuperAdmin: true }, '/admin'],
    [user('admin', ['events:write']), '/admin/events'],
    [user('admin', ['email-settings:manage']), '/admin/email-settings'],
    [user('admin', ['departments:create']), '/admin/departments'],
    [user('admin', ['manuals:manage']), '/admin/sunday-school/manual'],
    [user('admin', ['announcements:write']), '/admin/announcements'],
    [user('admin', ['newsletter:send']), '/admin/newsletter'],
    [user('admin', ['testimonies:moderate']), '/admin/testimonies'],
    [user('admin', ['newsletter:send', 'events:write']), '/admin/events'],
    [user('admin', ['events:write', 'member:read']), '/admin'],
  ];
  for (const [account, path] of cases) {
    const link = render(PortalLayout, account).match(
      /<a\b[^>]*aria-label="Admin dashboard"[^>]*>/,
    )?.[0];
    assert.ok(link);
    assert.ok(link.includes(`href="${path}"`));
    assert.ok(link.includes('title="Admin dashboard"'));
    assert.doesNotMatch(render(PortalLayout, account, true), /aria-label="Admin dashboard"/);
  }
  for (const account of [
    null,
    user('member', ['member:read', 'events:write']),
    user('admin'),
    user('admin', ['counselling:read']),
  ]) {
    assert.doesNotMatch(render(PortalLayout, account), /aria-label="Admin dashboard"/);
  }
});

test('member toolbar provides a home link to the feed', () => {
  for (const account of [user('member'), user('admin')]) {
    const link = render(PortalLayout, account).match(/<a\b[^>]*aria-label="Feed home"[^>]*>/)?.[0];
    assert.ok(link);
    assert.ok(link.includes('href="/portal"'));
  }
  assert.doesNotMatch(render(PortalLayout, null), /aria-label="Feed home"/);
  assert.doesNotMatch(render(PortalLayout, user('member'), true), /aria-label="Feed home"/);
});

test('public navigation remains available without a session', () => {
  const html = render(SiteNavigation, null);
  assert.match(html, /href="\/visit"/);
  assert.match(html, /href="\/about"/);
  assert.match(html, /href="\/login"/);
});

test('public navigation hides sign-in while signed in or restoring a session', () => {
  for (const [currentUser, loading] of [
    [user('member'), false],
    [user('admin'), false],
    [null, true],
    [user('member'), true],
  ]) {
    const html = render(SiteNavigation, currentUser, loading);
    assert.doesNotMatch(html, /href="\/login"/);
    assert.doesNotMatch(html, /href="\/signup"/);
    assert.match(html, /href="\/visit"/);
    if (!loading) assert.match(html, /href="\/portal"[^>]*>[\s\S]*?Oasis Connect/);
    else assert.doesNotMatch(html, /href="\/portal"/);
  }
});

test('preview-only URLs no longer resolve while live destinations remain', () => {
  const renderPath = (path, currentUser = null) =>
    renderToStaticMarkup(
      React.createElement(
        AuthContext.Provider,
        { value: { user: currentUser, loading: false, error: null } },
        React.createElement(
          MemoryRouter,
          { initialEntries: [path] },
          React.createElement(AppRoutes),
        ),
      ),
    );
  for (const path of ['/portal/sunday-school', '/sunday-school/sample-lesson']) {
    assert.match(renderPath(path), /Page not found/);
  }
  assert.match(renderPath('/help-bank'), /Help Bank/);
  assert.match(renderPath('/help-bank'), /Sign in to share or ask/);
  assert.doesNotMatch(renderPath('/portal/help-bank'), /Page not found/);
  assert.equal(canSeeAdminLink('/admin/help-bank', user('admin')), false);
  assert.equal(canSeeAdminLink('/admin/help-bank', user('admin', ['helpbank:moderate'])), true);
  assert.match(renderPath('/portal/notifications', user('member')), /Notifications/);
  assert.doesNotMatch(renderPath('/portal/community', user('member')), /Page not found/);
  assert.match(renderPath('/portal/groups', user('member')), /Your groups/);
  assert.match(renderPath('/portal/groups', user('member')), /Explore more groups/);
  assert.match(renderPath('/admin/access', user('admin', ['access:read'])), /Access and roles/);
  assert.match(renderPath('/admin/audit', user('admin', ['audit:read'])), /Audit log/);
  assert.match(renderPath('/portal', user('member')), /Your community feed/);
  assert.match(renderPath('/portal', user('member')), /Your profile is needed/);
  assert.doesNotMatch(renderPath('/portal', null), /Your community feed/);
  assert.match(renderPath('/admin/events', user('admin', ['events:write'])), /Events/);
  assert.match(renderPath('/sunday-school/manual'), /Sunday school manual/);
});

test('livestream settings require an admin with the dedicated scope', () => {
  const path = '/admin/livestream';
  for (const account of [null, user('member', ['livestream:manage']), user('admin')]) {
    assert.equal(canSeeAdminLink(path, account), false);
    assert.doesNotMatch(render(AdminLayout, account), /href="\/admin\/livestream"/);
  }
  const admin = user('admin', ['livestream:manage']);
  assert.equal(canSeeAdminLink(path, admin), true);
  assert.match(render(AdminLayout, admin), /href="\/admin\/livestream"/);
  const page = (account) =>
    renderToStaticMarkup(
      React.createElement(
        AuthContext.Provider,
        { value: { user: account, loading: false, error: null } },
        React.createElement(
          MemoryRouter,
          { initialEntries: [path] },
          React.createElement(AppRoutes),
        ),
      ),
    );
  assert.match(page(user('admin')), /livestream:manage permission is required/);
  assert.match(page(admin), /Loading livestream settings/);
});

test('homepage settings require an admin with the dedicated scope', () => {
  const path = '/admin/homepage';
  for (const account of [null, user('member', ['homepage:manage']), user('admin')]) {
    assert.equal(canSeeAdminLink(path, account), false);
    assert.doesNotMatch(render(AdminLayout, account), /href="\/admin\/homepage"/);
  }
  const admin = user('admin', ['homepage:manage']);
  assert.equal(canSeeAdminLink(path, admin), true);
  assert.match(render(AdminLayout, admin), /href="\/admin\/homepage"/);
  const page = (account) =>
    renderToStaticMarkup(
      React.createElement(
        AuthContext.Provider,
        { value: { user: account, loading: false, error: null } },
        React.createElement(
          ConfirmationProvider,
          null,
          React.createElement(
            MemoryRouter,
            { initialEntries: [path] },
            React.createElement(AppRoutes),
          ),
        ),
      ),
    );
  assert.match(page(user('admin')), /homepage:manage permission is required/);
  assert.match(page(admin), /Loading homepage settings/);
});

test('the Bible reader is in the portal for signed-in members', () => {
  const renderPath = (path, currentUser) =>
    renderToStaticMarkup(
      React.createElement(
        AuthContext.Provider,
        { value: { user: currentUser, loading: false, error: null } },
        React.createElement(
          ConfirmationProvider,
          null,
          React.createElement(
            MemoryRouter,
            { initialEntries: [path] },
            React.createElement(AppRoutes),
          ),
        ),
      ),
    );
  assert.match(render(PortalLayout, user('member')), /href="\/portal\/bible"/);
  assert.match(renderPath('/portal/bible/JHN.3', user('member')), /Read the Bible/);
  assert.doesNotMatch(renderPath('/portal/bible', null), /Read the Bible/);
});

test('admin navigation provides member portal access only for signed-in admins', () => {
  const sidebarLink = /class="admin-website-link" href="\/portal"/;
  assert.match(render(AdminLayout, user('admin')), sidebarLink);
  assert.doesNotMatch(render(AdminLayout, null), /href="\/portal"/);
  assert.doesNotMatch(render(AdminLayout, user('member')), sidebarLink);
});

test('admin header icons: home is the overview, @ is Oasis Connect, never sign-in', () => {
  const html = render(AdminLayout, user('admin'));
  assert.match(
    html,
    /href="\/admin"[^>]*aria-label="Workspace overview"|aria-label="Workspace overview"[^>]*href="\/admin"/,
  );
  assert.match(
    html,
    /href="\/portal"[^>]*aria-label="Oasis Connect"|aria-label="Oasis Connect"[^>]*href="\/portal"/,
  );
  assert.doesNotMatch(html, /href="\/login"[^>]*aria-label="Account"/);
});

test('group management is available only to admins with group scopes', () => {
  const path = '/admin/groups';
  for (const scope of ['groups:write', 'groups:members:read', 'groups:members:write']) {
    assert.equal(canSeeAdminLink(path, user('admin', [scope])), true);
    assert.equal(canSeeAdminLink(path, user('member', [scope])), false);
    assert.match(render(AdminLayout, user('admin', [scope])), /href="\/admin\/groups"/);
  }
  assert.equal(canSeeAdminLink(path, user('admin')), false);
  const renderPath = (account) =>
    renderToStaticMarkup(
      React.createElement(
        AuthContext.Provider,
        { value: { user: account, loading: false, error: null } },
        React.createElement(
          MemoryRouter,
          { initialEntries: [path] },
          React.createElement(AppRoutes),
        ),
      ),
    );
  assert.match(renderPath(user('admin')), /group management permission is required/);
  assert.match(renderPath(user('admin', ['groups:write'])), /Create group/);
  assert.doesNotMatch(renderPath(user('admin', ['groups:members:read'])), /Create group/);
});

test('all main layouts provide a skip link to the main landmark', () => {
  for (const Component of [SiteLayout, PortalLayout, AdminLayout]) {
    const html = render(Component, user('admin'));
    assert.match(html, /href="#main-content">Skip to main content<\/a>/);
    assert.match(html, /<main[^>]*id="main-content"[^>]*tabindex="-1"/);
  }
});

test('admin breadcrumb identifies a route independently of its menu permission', () => {
  const html = renderToStaticMarkup(
    React.createElement(
      AuthContext.Provider,
      { value: { user: user('admin'), loading: false, error: null } },
      React.createElement(
        ConfirmationProvider,
        null,
        React.createElement(
          MemoryRouter,
          { initialEntries: ['/admin/newsletter'] },
          React.createElement(AdminLayout),
        ),
      ),
    ),
  );
  assert.match(html, /Church workspace.*<strong>Newsletter<\/strong>/);
  assert.doesNotMatch(html, /href="\/admin\/newsletter"/);
});

test('sign-in preserves allowed portal and newsletter destinations without allowing external redirects', () => {
  function renderLogin(returnTo) {
    return renderToStaticMarkup(
      React.createElement(
        AuthContext.Provider,
        { value: { user: user('admin'), loading: false, error: null } },
        React.createElement(
          MemoryRouter,
          { initialEntries: [{ pathname: '/login', state: { returnTo } }] },
          React.createElement(Login),
        ),
      ),
    );
  }
  for (const path of [
    '/admin/newsletter',
    '/admin/email-settings',
    '/admin/departments',
    '/admin/access',
    '/admin/audit',
    '/admin/groups',
    '/portal/profile',
    '/portal/people',
    '/portal/community',
    '/groups/music',
  ]) {
    assert.ok(renderLogin(path).includes(`href="${path}"`));
  }
  assert.match(renderLogin('//example.com'), /href="\/admin"/);
});

test('notification targets link to the corresponding public content', () => {
  function targetHtml(target) {
    return renderToStaticMarkup(
      React.createElement(MemoryRouter, null, React.createElement(NotificationTarget, { target })),
    );
  }
  assert.match(targetHtml({ kind: 'EVENT', id: 'event/1' }), /href="\/events\/event%2F1"/);
  assert.match(
    targetHtml({ kind: 'ANNOUNCEMENT', id: 'announcement/1' }),
    /href="\/announcements\/announcement%2F1"/,
  );
  assert.match(
    targetHtml({ kind: 'FELLOWSHIP_POST', id: 'post', fellowshipId: 'group/1' }),
    /href="\/fellowships\/group%2F1"/,
  );
  assert.equal(targetHtml({ kind: 'EVENT', id: '' }), '');
});

test('API-backed routes are available by default without bypassing authentication', () => {
  const renderPath = (path, currentUser) =>
    renderToStaticMarkup(
      React.createElement(
        AuthContext.Provider,
        { value: { user: currentUser, loading: false, error: null } },
        React.createElement(
          MemoryRouter,
          { initialEntries: [path] },
          React.createElement(AppRoutes),
        ),
      ),
    );
  const admin = user('admin', [
    'member:read',
    'events:write',
    'announcements:write',
    'testimonies:moderate',
  ]);
  for (const path of [
    '/admin',
    '/admin/events',
    '/admin/announcements',
    '/admin/members',
    '/admin/testimonies',
    '/portal/profile',
    '/portal/people',
    '/portal/testimony',
  ]) {
    assert.doesNotMatch(renderPath(path, admin), /Page not found/);
    assert.equal(renderPath(path, null), '');
  }
  assert.match(render(AdminLayout, admin), /href="\/admin\/testimonies"/);
  assert.doesNotMatch(render(AdminLayout, user('admin')), /href="\/admin\/testimonies"/);
});

test('declarations need an admin with declarations:manage', () => {
  const path = '/admin/declarations';
  for (const account of [null, user('member', ['declarations:manage']), user('admin')])
    assert.equal(canSeeAdminLink(path, account), false);
  assert.equal(canSeeAdminLink(path, user('admin', ['declarations:manage'])), true);
});
