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

const values = { from: ' church@example.com ', apiKey: '' }

test('request payload omits a blank API key and sends a replacement', () => {
  const parsed = settings.emailSettingsSchema.parse(values)
  assert.deepEqual(settings.emailSettingsPayload(parsed), { from: 'church@example.com' })
  assert.deepEqual(settings.emailSettingsPayload({ ...parsed, apiKey: '   ' }), { from: 'church@example.com' })
  assert.deepEqual(settings.emailSettingsPayload({ ...parsed, apiKey: ' new-secret ' }), {
    from: 'church@example.com', apiKey: 'new-secret',
  })
  assert.equal(settings.emailSettingsSchema.safeParse({ ...values, from: `${'a'.repeat(240)}@example.com` }).success, true)
  assert.equal(settings.emailSettingsSchema.safeParse({ ...values, from: `${'a'.repeat(243)}@example.com` }).success, false)
})

test('only a saved Resend key can be preserved', () => {
  assert.equal(settings.hasSavedApiKey({ source: 'environment', apiKeyConfigured: true }), false)
  assert.equal(settings.hasSavedApiKey({ source: 'none', apiKeyConfigured: false }), false)
  assert.equal(settings.hasSavedApiKey({ source: 'reconfiguration_required', apiKeyConfigured: true }), false)
  assert.equal(settings.hasSavedApiKey({ source: 'saved', apiKeyConfigured: false }), false)
  assert.equal(settings.hasSavedApiKey({ source: 'saved', apiKeyConfigured: true }), true)
})

test('settings use authenticated GET and PUT with the agreed endpoint', async () => {
  const requests = []
  globalThis.fetch = async (url, options) => {
    requests.push({ url, ...options })
    return new Response(JSON.stringify({ data: { source: 'saved', apiKeyConfigured: true } }), { status: 200 })
  }
  await settings.getEmailSettings()
  await settings.saveEmailSettings(values)
  assert.equal(requests[0].url, 'http://localhost:3000/settings/auth-email')
  assert.equal(requests[0].method, 'GET')
  assert.equal(requests[1].method, 'PUT')
  assert.equal(requests[1].headers.Authorization, 'Bearer access')
  assert.deepEqual(JSON.parse(requests[1].body), { from: 'church@example.com' })
})
