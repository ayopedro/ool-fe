import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer as createHttpServer } from 'node:http'
import { createServer } from 'vite'

let vite
let startBrowserTelemetry

before(async () => {
  vite = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  ;({ startBrowserTelemetry } = await vite.ssrLoadModule('/src/telemetry/browser.ts'))
})

after(async () => {
  await vite?.close()
})

async function mockEndpoint(status = 204) {
  const requests = []
  const server = createHttpServer((request, response) => {
    let body = ''
    request.setEncoding('utf8')
    request.on('data', (chunk) => { body += chunk })
    request.on('end', () => {
      requests.push({ path: request.url, headers: request.headers, body: JSON.parse(body) })
      response.writeHead(status).end()
    })
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  return {
    requests,
    url: `http://127.0.0.1:${server.address().port}/telemetry/browser`,
    close: () => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())),
  }
}

async function waitFor(predicate) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (predicate()) return
    await new Promise((resolve) => setTimeout(resolve, 10))
  }
  assert.fail('Timed out waiting for telemetry')
}

function browser() {
  const target = new EventTarget()
  target.performance = { now: () => 123.6 }
  return target
}

test('exports bounded anonymous events to the local ingestion endpoint', async () => {
  const endpoint = await mockEndpoint()
  const target = browser()
  const stop = startBrowserTelemetry(endpoint.url, target)
  try {
    target.dispatchEvent(new Event('load'))
    target.dispatchEvent(new Event('load'))
    const error = new Event('error')
    error.message = 'private@example.com'
    error.filename = 'https://example.com/?token=secret'
    target.dispatchEvent(error)
    target.dispatchEvent(new Event('unhandledrejection'))
    for (let i = 0; i < 20; i++) target.dispatchEvent(error)
    await waitFor(() => endpoint.requests.length === 11)

    const events = endpoint.requests.flatMap((request) => request.body.events)
    assert.deepEqual(events.filter((event) => event.type === 'page_load'), [{ type: 'page_load', durationMs: 124 }])
    assert.equal(events.filter((event) => event.type === 'runtime_error').length, 9)
    assert.equal(events.filter((event) => event.type === 'unhandled_rejection').length, 1)
    for (const request of endpoint.requests) {
      assert.equal(request.path, '/telemetry/browser')
      assert.equal(request.headers['content-type'], 'application/json')
      assert.equal(request.headers.authorization, undefined)
      assert.equal(request.headers.cookie, undefined)
      assert.equal(request.headers.referer, undefined)
      assert.doesNotMatch(JSON.stringify(request.body), /private|secret|example\.com/)
    }
  } finally {
    stop()
    await endpoint.close()
  }
})

test('stops exporting after a failed response without logging event details', async () => {
  const endpoint = await mockEndpoint(503)
  const target = browser()
  const warnings = []
  const warn = console.warn
  console.warn = (...args) => warnings.push(args)
  const stop = startBrowserTelemetry(endpoint.url, target)
  try {
    target.dispatchEvent(new Event('load'))
    await waitFor(() => warnings.length === 1)
    target.dispatchEvent(new Event('error'))
    await new Promise((resolve) => setTimeout(resolve, 30))
    assert.equal(endpoint.requests.length, 1)
    assert.deepEqual(warnings, [['Browser telemetry export failed; telemetry is disabled for this page.']])
  } finally {
    stop()
    console.warn = warn
    await endpoint.close()
  }
})

test('stops observing events when disposed', async () => {
  const endpoint = await mockEndpoint()
  const target = browser()
  const stop = startBrowserTelemetry(endpoint.url, target)
  try {
    stop()
    target.dispatchEvent(new Event('load'))
    target.dispatchEvent(new Event('error'))
    await new Promise((resolve) => setTimeout(resolve, 30))
    assert.equal(endpoint.requests.length, 0)
  } finally {
    await endpoint.close()
  }
})
