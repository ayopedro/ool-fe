import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

let server
let settings
const originalFetch = globalThis.fetch
const originalStorage = globalThis.sessionStorage

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000'
  globalThis.sessionStorage = { getItem: () => JSON.stringify({ accessToken: 'access', refreshToken: 'refresh' }) }
  server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  settings = await server.ssrLoadModule('/src/auth/emailSettings.ts')
})

after(async () => {
  globalThis.fetch = originalFetch
  globalThis.sessionStorage = originalStorage
  await server?.close()
})

const values = { from: ' church@example.com ', host: ' smtp.example.com ', port: '587', secure: 'false', username: ' admin ', password: '' }

test('request payload preserves a saved password by omitting the empty field', () => {
  const parsed = settings.emailSettingsSchema.parse(values)
  assert.deepEqual(settings.emailSettingsPayload(parsed), {
    from: 'church@example.com', host: 'smtp.example.com', port: 587, secure: false, username: 'admin',
  })
  assert.deepEqual(settings.emailSettingsPayload({ ...parsed, secure: 'true', password: ' new secret ' }), {
    from: 'church@example.com', host: 'smtp.example.com', port: 587, secure: true, username: 'admin', password: ' new secret ',
  })
  assert.equal(settings.emailSettingsSchema.safeParse({ ...values, port: '65536' }).success, false)
  assert.equal(settings.emailSettingsSchema.safeParse({ ...values, port: '1.5' }).success, false)
  assert.equal(settings.emailSettingsSchema.safeParse({ ...values, from: `${'a'.repeat(240)}@example.com` }).success, true)
  assert.equal(settings.emailSettingsSchema.safeParse({ ...values, from: `${'a'.repeat(243)}@example.com` }).success, false)
})

test('only a saved password can be preserved, not an environment password', () => {
  assert.equal(settings.hasSavedPassword({ source: 'environment', passwordConfigured: true }), false)
  assert.equal(settings.hasSavedPassword({ source: 'none', passwordConfigured: false }), false)
  assert.equal(settings.hasSavedPassword({ source: 'saved', passwordConfigured: false }), false)
  assert.equal(settings.hasSavedPassword({ source: 'saved', passwordConfigured: true }), true)
})

test('settings use authenticated GET and PUT with the agreed endpoint', async () => {
  const requests = []
  globalThis.fetch = async (url, options) => {
    requests.push({ url, ...options })
    return new Response(JSON.stringify({ data: { source: 'saved', passwordConfigured: true } }), { status: 200 })
  }
  await settings.getEmailSettings()
  await settings.saveEmailSettings(values)
  assert.equal(requests[0].url, 'http://localhost:3000/settings/auth-email')
  assert.equal(requests[0].method, 'GET')
  assert.equal(requests[1].method, 'PUT')
  assert.equal(requests[1].headers.Authorization, 'Bearer access')
  assert.equal('password' in JSON.parse(requests[1].body), false)
})
