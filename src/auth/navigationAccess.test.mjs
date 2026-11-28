import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { createServer } from 'vite'

let server
let canSeeAdminLink
let AuthContext
let AdminLayout
let PortalLayout
let SiteNavigation
let SiteLayout
let NotificationTarget
let Login
let AppRoutes

before(async () => {
  process.env.VITE_MEMBERS_API_ENABLED = 'true'
  process.env.VITE_EVENTS_API_ENABLED = 'true'
  server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  ;({ canSeeAdminLink } = await server.ssrLoadModule('/src/auth/navigationAccess.ts'))
  ;({ AuthContext } = await server.ssrLoadModule('/src/auth/useAuth.ts'))
  ;({ AdminLayout } = await server.ssrLoadModule('/src/components/AdminLayout.tsx'))
  ;({ PortalLayout } = await server.ssrLoadModule('/src/components/PortalLayout.tsx'))
  ;({ SiteNavigation } = await server.ssrLoadModule('/src/components/SiteNavigation.tsx'))
  ;({ SiteLayout } = await server.ssrLoadModule('/src/components/SiteLayout.tsx'))
  ;({ NotificationTarget } = await server.ssrLoadModule('/src/pages/Notifications.tsx'))
  ;({ Login } = await server.ssrLoadModule('/src/pages/Login.tsx'))
  ;({ AppRoutes } = await server.ssrLoadModule('/src/App.tsx'))
})

after(async () => { await server?.close() })

const user = (role, scopes = []) => ({ id: '1', email: 'user@example.com', role, scopes, profile: null })

function render(Component, currentUser, loading = false) {
  return renderToStaticMarkup(React.createElement(AuthContext.Provider, {
    value: { user: currentUser, loading, error: null },
  }, React.createElement(MemoryRouter, null, React.createElement(Component))))
}

test('admin links use effective scopes and the backend role and OR requirements', () => {
  for (const scope of ['member:read', 'member:manage']) {
    assert.equal(canSeeAdminLink('/admin/members', user('admin', [scope])), true)
    assert.equal(canSeeAdminLink('/admin', user('admin', [scope])), true)
    assert.equal(canSeeAdminLink('/admin/members', user('member', [scope])), false)
  }
  assert.equal(canSeeAdminLink('/admin/members', user('admin', ['member:edit'])), false)
  assert.equal(canSeeAdminLink('/admin/fellowship-manual', user('admin', ['manuals:manage'])), true)
  assert.equal(canSeeAdminLink('/admin/sunday-school/manual', user('member', ['manuals:manage'])), false)
  assert.equal(canSeeAdminLink('/admin/newsletter', user('admin', ['newsletter:send'])), true)
  assert.equal(canSeeAdminLink('/admin/newsletter', null), false)
})

test('admin navigation hides restricted and preview-only destinations', () => {
  for (const [currentUser, loading] of [[null, false], [user('admin', ['member:read', 'manuals:manage']), true], [user('member', ['member:read', 'manuals:manage']), false]]) {
    const html = render(AdminLayout, currentUser, loading)
    assert.doesNotMatch(html, /href="\/admin\/members"/)
    assert.doesNotMatch(html, /href="\/admin\/fellowship-manual"/)
    assert.doesNotMatch(html, /href="\/admin\/events"/)
    assert.doesNotMatch(html, /href="\/admin\/announcements"/)
    assert.doesNotMatch(html, /href="\/admin\/groups"/)
    assert.doesNotMatch(html, /href="\/admin\/help-bank"/)
    assert.match(html, /href="\//)
  }
  const html = render(AdminLayout, user('admin', ['member:manage', 'manuals:manage', 'access:read']))
  assert.match(html, /href="\/admin\/members"/)
  assert.match(html, /href="\/admin\/fellowship-manual"/)
  assert.doesNotMatch(html, /href="\/admin\/access"/)
  assert.doesNotMatch(html, /href="\/admin\/newsletter"/)
})

test('live event and announcement management links require their own scope and admin role', () => {
  for (const [path, scope] of [['events', 'events:write'], ['announcements', 'announcements:write']]) {
    const url = `/admin/${path}`
    assert.equal(canSeeAdminLink(url, null), false)
    assert.equal(canSeeAdminLink(url, user('member', [scope])), false)
    assert.equal(canSeeAdminLink(url, user('admin', [])), false)
    assert.equal(canSeeAdminLink(url, user('admin', [scope])), true)
    const html = render(AdminLayout, user('admin', [scope]))
    assert.ok(html.includes(`href="${url}"`))
    const other = path === 'events' ? 'announcements' : 'events'
    assert.ok(!html.includes(`href="/admin/${other}"`))
    assert.ok(!render(AdminLayout, user('admin', [scope]), true).includes(`href="${url}"`))
  }
})

test('member navigation hides authenticated destinations when signed out or loading', () => {
  for (const [currentUser, loading] of [[null, false], [user('member'), true]]) {
    const html = render(PortalLayout, currentUser, loading)
    assert.doesNotMatch(html, /href="\/portal\/notifications"/)
    assert.doesNotMatch(html, /href="\/portal\/profile"/)
    assert.doesNotMatch(html, /href="\/portal\/sunday-school"/)
    assert.doesNotMatch(html, /href="\/portal\/groups"/)
  }
  const html = render(PortalLayout, user('member'))
  assert.match(html, /href="\/portal\/notifications"/)
  assert.match(html, /href="\/portal\/profile"/)
  assert.match(html, /href="\/portal\/people"/)
})

test('public navigation remains available without a session', () => {
  const html = render(SiteNavigation, null)
  assert.match(html, /href="\/visit"/)
  assert.match(html, /href="\/groups"/)
  assert.match(html, /href="\/login"/)
})

test('preview-only URLs no longer resolve while live destinations remain', () => {
  const renderPath = (path, currentUser = null) => renderToStaticMarkup(React.createElement(AuthContext.Provider, {
    value: { user: currentUser, loading: false, error: null },
  }, React.createElement(MemoryRouter, { initialEntries: [path] }, React.createElement(AppRoutes))))
  for (const path of ['/admin/help-bank', '/admin/access', '/admin/livestream', '/portal/help-bank', '/portal/groups', '/portal/sunday-school', '/sunday-school/sample-lesson']) {
    assert.match(renderPath(path), /Page not found/)
  }
  assert.match(renderPath('/portal/notifications', user('member')), /Notifications/)
  assert.match(renderPath('/admin/events', user('admin', ['events:write'])), /Events/)
  assert.match(renderPath('/sunday-school/manual'), /Sunday school manual/)
})

test('admin navigation provides member portal access only for signed-in admins', () => {
  assert.match(render(AdminLayout, user('admin')), /href="\/portal"/)
  assert.doesNotMatch(render(AdminLayout, null), /href="\/portal"/)
  assert.doesNotMatch(render(AdminLayout, user('member')), /href="\/portal"/)
})

test('all main layouts provide a skip link to the main landmark', () => {
  for (const Component of [SiteLayout, PortalLayout, AdminLayout]) {
    const html = render(Component, user('admin'))
    assert.match(html, /href="#main-content">Skip to main content<\/a>/)
    assert.match(html, /<main[^>]*id="main-content"[^>]*tabindex="-1"/)
  }
})

test('admin breadcrumb identifies a route independently of its menu permission', () => {
  const html = renderToStaticMarkup(React.createElement(AuthContext.Provider, {
    value: { user: user('admin'), loading: false, error: null },
  }, React.createElement(MemoryRouter, { initialEntries: ['/admin/newsletter'] }, React.createElement(AdminLayout))))
  assert.match(html, /Church workspace.*<strong>Newsletter<\/strong>/)
  assert.doesNotMatch(html, /href="\/admin\/newsletter"/)
})

test('sign-in preserves allowed portal and newsletter destinations without allowing external redirects', () => {
  function renderLogin(returnTo) {
    return renderToStaticMarkup(React.createElement(AuthContext.Provider, {
      value: { user: user('admin'), loading: false, error: null },
    }, React.createElement(MemoryRouter, { initialEntries: [{ pathname: '/login', state: { returnTo } }] }, React.createElement(Login))))
  }
  for (const path of ['/admin/newsletter', '/portal/profile', '/portal/people']) {
    assert.ok(renderLogin(path).includes(`href="${path}"`))
  }
  assert.match(renderLogin('//example.com'), /href="\/admin"/)
})

test('notification targets link to the corresponding public content', () => {
  function targetHtml(target) {
    return renderToStaticMarkup(React.createElement(MemoryRouter, null, React.createElement(NotificationTarget, { target })))
  }
  assert.match(targetHtml({ kind: 'EVENT', id: 'event/1' }), /href="\/events\/event%2F1"/)
  assert.match(targetHtml({ kind: 'ANNOUNCEMENT', id: 'announcement/1' }), /href="\/announcements\/announcement%2F1"/)
  assert.match(targetHtml({ kind: 'FELLOWSHIP_POST', id: 'post', fellowshipId: 'group/1' }), /href="\/fellowships\/group%2F1"/)
  assert.equal(targetHtml({ kind: 'EVENT', id: '' }), '')
})

test('API-backed links are unavailable when their APIs are disabled', async () => {
  process.env.VITE_MEMBERS_API_ENABLED = 'false'
  process.env.VITE_EVENTS_API_ENABLED = 'false'
  const previewServer = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  try {
    const { PortalLayout: PreviewPortal } = await previewServer.ssrLoadModule('/src/components/PortalLayout.tsx')
    const { AdminLayout: PreviewAdmin } = await previewServer.ssrLoadModule('/src/components/AdminLayout.tsx')
    const { AuthContext: PreviewAuthContext } = await previewServer.ssrLoadModule('/src/auth/useAuth.ts')
    const { AppRoutes: DisabledRoutes } = await previewServer.ssrLoadModule('/src/App.tsx')
    const { NotificationTarget: DisabledTarget } = await previewServer.ssrLoadModule('/src/pages/Notifications.tsx')
    const html = renderToStaticMarkup(React.createElement(PreviewAuthContext.Provider, {
      value: { user: null, loading: false, error: null },
    }, React.createElement(MemoryRouter, null, React.createElement(PreviewPortal))))
    assert.doesNotMatch(html, /href="\/portal\/profile"/)
    assert.doesNotMatch(html, /href="\/portal\/notifications"/)
    const adminHtml = renderToStaticMarkup(React.createElement(PreviewAuthContext.Provider, {
      value: { user: null, loading: false, error: null },
    }, React.createElement(MemoryRouter, null, React.createElement(PreviewAdmin))))
    assert.doesNotMatch(adminHtml, /href="\/admin\/events"/)
    assert.doesNotMatch(adminHtml, /href="\/admin\/announcements"/)
    assert.doesNotMatch(adminHtml, /href="\/admin\/members"/)
    assert.equal(renderToStaticMarkup(React.createElement(MemoryRouter, null, React.createElement(DisabledTarget, { target: { kind: 'EVENT', id: 'event' } }))), '')
    for (const path of ['/admin/events', '/admin/announcements', '/admin/members', '/portal/profile', '/portal/people']) {
      const page = renderToStaticMarkup(React.createElement(PreviewAuthContext.Provider, {
        value: { user: null, loading: false, error: null },
      }, React.createElement(MemoryRouter, { initialEntries: [path] }, React.createElement(DisabledRoutes))))
      assert.match(page, /Page not found/)
    }
  } finally {
    await previewServer.close()
    process.env.VITE_MEMBERS_API_ENABLED = 'true'
    process.env.VITE_EVENTS_API_ENABLED = 'true'
  }
})
