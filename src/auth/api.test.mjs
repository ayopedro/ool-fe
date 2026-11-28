import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

let server
let authRequest
let getMe
const originalFetch = globalThis.fetch

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000'
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  ;({ authRequest, getMe } = await server.ssrLoadModule('/src/auth/api.ts'))
})

after(async () => {
  globalThis.fetch = originalFetch
  await server?.close()
})

test('auth requests use the documented methods, envelope and bearer tokens', async () => {
  const requests = []
  globalThis.fetch = async (url, options) => {
    requests.push({ url, ...options })
    return new Response(JSON.stringify({ message: 'Success', data: { id: 'user' } }), { status: 200 })
  }
  assert.deepEqual(await getMe('access'), { id: 'user' })
  await authRequest('refresh', undefined, 'refresh')
  await authRequest('login', { email: 'user@example.com', password: 'password' })
  assert.equal(requests[0].method, 'GET')
  assert.equal(requests[0].headers.Authorization, 'Bearer access')
  assert.equal(requests[1].method, 'POST')
  assert.equal(requests[1].headers.Authorization, 'Bearer refresh')
  assert.equal(requests[2].url, 'http://localhost:3000/auth/login')
  assert.deepEqual(JSON.parse(requests[2].body), { email: 'user@example.com', password: 'password' })
})

test('auth requests report backend and network errors without treating them as success', async () => {
  globalThis.fetch = async () => new Response(JSON.stringify({ error: { message: 'Invalid or expired code' } }), { status: 401 })
  await assert.rejects(authRequest('password/verify', {}), { message: 'Invalid or expired code', status: 401 })
  globalThis.fetch = async () => { throw new TypeError('offline') }
  await assert.rejects(authRequest('login', {}), /Could not reach the server/)
  globalThis.fetch = async () => new Response('{}', { status: 200 })
  await assert.rejects(authRequest('login', {}), /unexpected response/)
})
