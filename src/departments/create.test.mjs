import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

let server
let departments
const originalFetch = globalThis.fetch
const originalStorage = globalThis.sessionStorage
const values = {
  slug: 'welcome-team', name: 'Welcome team', tagline: 'Welcome everyone', description: 'Help people feel at home.',
  leaderUserId: '4f56109a-7fd3-47e0-8ca1-e5faafc87ae2', activities: ' Greet guests \n\n Help newcomers ', image: '', hue: '', isPublic: false,
}

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000'
  globalThis.sessionStorage = { getItem: () => JSON.stringify({ accessToken: 'access', refreshToken: 'refresh' }) }
  server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  departments = await server.ssrLoadModule('/src/departments/create.ts')
})

after(async () => {
  globalThis.fetch = originalFetch
  globalThis.sessionStorage = originalStorage
  await server?.close()
})

test('department validation enforces the creation contract', () => {
  assert.equal(departments.departmentSchema.safeParse(values).success, true)
  for (const slug of ['', 'Wrong Slug', 'trailing-', 'two--hyphens']) {
    assert.equal(departments.departmentSchema.safeParse({ ...values, slug }).success, false)
  }
  assert.equal(departments.departmentSchema.safeParse({ ...values, name: '  ' }).success, false)
  assert.equal(departments.departmentSchema.safeParse({ ...values, leaderUserId: '' }).success, false)
  assert.equal(departments.departmentSchema.safeParse({ ...values, leaderUserId: 'Alex' }).success, false)
  assert.equal(departments.departmentSchema.safeParse({ ...values, activities: 'x'.repeat(501) }).success, false)
  assert.equal(departments.departmentSchema.safeParse({ ...values, activities: Array(101).fill('a').join('\n') }).success, false)
  assert.equal(departments.departmentSchema.safeParse({ ...values, image: 'javascript:alert(1)' }).success, false)
})

test('creation sends the authenticated DTO and surfaces backend errors', async () => {
  let request
  globalThis.fetch = async (url, options) => {
    request = { url, ...options }
    return new Response(JSON.stringify({ data: { id: '1' } }), { status: 201 })
  }
  await departments.createDepartment(values)
  assert.equal(request.url, 'http://localhost:3000/departments')
  assert.equal(request.method, 'POST')
  assert.equal(request.headers.Authorization, 'Bearer access')
  assert.deepEqual(JSON.parse(request.body), {
    slug: 'welcome-team', name: 'Welcome team', tagline: 'Welcome everyone', description: 'Help people feel at home.',
    leaderUserId: values.leaderUserId, activities: ['Greet guests', 'Help newcomers'], isPublic: false,
  })

  globalThis.fetch = async () => new Response(JSON.stringify({ error: { message: 'Department slug already exists' } }), { status: 409 })
  await assert.rejects(departments.createDepartment(values), { status: 409, message: 'Department slug already exists' })
})

test('eligible leaders are loaded with authentication and invalid responses are rejected', async () => {
  let request
  const leaders = [{ id: values.leaderUserId, name: 'Alex' }]
  globalThis.fetch = async (url, options) => {
    request = { url, ...options }
    return new Response(JSON.stringify({ data: leaders }), { status: 200 })
  }
  assert.deepEqual(await departments.getEligibleLeaders(), leaders)
  assert.equal(request.url, 'http://localhost:3000/departments/eligible-leaders')
  assert.equal(request.headers.Authorization, 'Bearer access')
  globalThis.fetch = async () => new Response(JSON.stringify({ data: [] }), { status: 200 })
  assert.deepEqual(await departments.getEligibleLeaders(), [])
  globalThis.fetch = async () => new Response(JSON.stringify({ data: [{ id: 'invalid', name: 'Alex' }] }), { status: 200 })
  await assert.rejects(departments.getEligibleLeaders(), /unexpected response/)
  globalThis.fetch = async () => new Response(JSON.stringify({ error: { message: 'Not allowed' } }), { status: 403 })
  await assert.rejects(departments.getEligibleLeaders(), { status: 403, message: 'Not allowed' })
})

test('slugs are generated from department names and pass validation', async () => {
  const { slugify, departmentSchema } = departments
  assert.equal(slugify('Media'), 'media')
  assert.equal(slugify('  Children’s Church  '), 'children-s-church')
  assert.equal(slugify('Sanctuary Keepers & Ushers'), 'sanctuary-keepers-ushers')
  assert.equal(slugify('Café Team'), 'cafe-team')
  assert.equal(departmentSchema.shape.slug.safeParse(slugify('Youth -- Choir!')).success, true)
})
