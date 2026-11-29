import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { createServer } from 'vite'

let server
let ContentProvider
let initialContent
let Events
let Visit
let Resources
let Testimony
let Editorial
let Groups

before(async () => {
  delete process.env.VITE_SANITY_PROJECT_ID
  delete process.env.VITE_SANITY_DATASET
  server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  ;({ ContentProvider } = await server.ssrLoadModule('/src/content/ContentContext.tsx'))
  ;({ initialContent } = await server.ssrLoadModule('/src/content/seed.ts'))
  ;({ Events, Visit } = await server.ssrLoadModule('/src/pages/ChurchPages.tsx'))
  ;({ Resources, Testimony } = await server.ssrLoadModule('/src/pages/Connect.tsx'))
  ;({ Editorial } = await server.ssrLoadModule('/src/pages/Editorial.tsx'))
  ;({ Groups } = await server.ssrLoadModule('/src/pages/Groups.tsx'))
})

after(async () => { await server?.close() })

function render(component) {
  return renderToStaticMarkup(React.createElement(MemoryRouter, null,
    React.createElement(ContentProvider, null, component)))
}

test('fallbacks contain no sample editorial or resources', () => {
  for (const section of ['pastorDesk', 'devotionals', 'hymns', 'declarations']) {
    assert.deepEqual(initialContent[section], [])
  }
  assert.ok(initialContent.posts.length > 0, 'previously published church articles remain available')
  assert.ok(initialContent.events.some((event) => event.id === 'easter-2026'), 'previously published church events remain available')
  assert.ok(initialContent.services.length > 0, 'church service information remains available')
})

test('community content loads by default while unconfigured editorial content shows empty states', () => {
  const events = render(React.createElement(Events))
  assert.match(events, /Loading events/)
  assert.match(events, /Loading announcements/)
  const resources = render(React.createElement(Resources))
  assert.match(resources, /hymnal links will appear here/)
  assert.match(resources, /declarations will appear here/)
  assert.doesNotMatch(resources, /Lorem ipsum|example declaration|Amazing Grace/i)
  for (const kind of ['pastorDesk', 'devotionals']) {
    assert.doesNotMatch(render(React.createElement(Editorial, { kind })), /Lorem ipsum|\(sample\)/i)
  }
  assert.match(render(React.createElement(Groups)), /Blessed Generation/)
})

test('testimony contact page remains available', () => {
  const html = render(React.createElement(Testimony))
  assert.match(html, /Share your testimony/)
  assert.match(html, /mailto:info@rccgsouthampton\.org/)
  assert.match(html, /tel:\+442382549777/)
  assert.match(html, /href="\/portal\/testimony"/)
  assert.match(html, /Loading testimonies/)
})

test('new-tab links show an icon and retain a screen-reader announcement', () => {
  const html = render(React.createElement(Visit))
  const link = html.match(/<a[^>]*>Get directions[\s\S]*?<\/a>/)?.[0]
  assert.ok(link)
  assert.match(link, /<svg[^>]*aria-hidden="true"/)
  assert.match(link, /<span class="sr-only"> \(opens in a new tab\)<\/span>/)
})
