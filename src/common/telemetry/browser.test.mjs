import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer as createHttpServer } from 'node:http';
import { createServer } from 'vite';

let vite;
let startBrowserTelemetry;

before(async () => {
  vite = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
  ({ startBrowserTelemetry } = await vite.ssrLoadModule('/src/common/telemetry/browser.ts'));
});

after(async () => {
  await vite?.close();
});

async function mockEndpoint(status = 204) {
  const requests = [];
  const server = createHttpServer((request, response) => {
    let body = '';
    request.setEncoding('utf8');
    request.on('data', (chunk) => {
      body += chunk;
    });
    request.on('end', () => {
      requests.push({ path: request.url, headers: request.headers, body: JSON.parse(body) });
      response.writeHead(status).end();
    });
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return {
    requests,
    url: `http://127.0.0.1:${server.address().port}/collect`,
    close: () =>
      new Promise((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve())),
      ),
  };
}

async function waitFor(predicate) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (predicate()) return;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  assert.fail('Timed out waiting for telemetry');
}

function browser() {
  const target = new EventTarget();
  target.performance = {
    now: () => 123.6,
    getEntriesByName: () => [
      { startTime: 45.4, name: 'first-contentful-paint', detail: 'private@example.com secret' },
    ],
  };
  target.location = { href: 'https://example.com/private@example.com?token=secret#secret' };
  target.document = { readyState: 'loading', title: 'private@example.com secret' };
  return target;
}

test('exports allowlisted Faro signals without sensitive event data or metadata', async () => {
  const endpoint = await mockEndpoint();
  const target = browser();
  const stop = startBrowserTelemetry(endpoint.url, 'staging', target);
  try {
    target.dispatchEvent(new Event('load'));
    target.dispatchEvent(new Event('load'));
    const error = new Event('error');
    error.message = 'private@example.com';
    error.filename = 'https://example.com/?token=secret';
    error.error = new Error('private@example.com secret');
    target.dispatchEvent(error);
    const rejection = new Event('unhandledrejection');
    rejection.reason = { message: 'private@example.com', token: 'secret' };
    target.dispatchEvent(rejection);
    for (let i = 0; i < 20; i++) target.dispatchEvent(error);
    await waitFor(() => endpoint.requests.length === 12);

    const measurements = endpoint.requests.flatMap((request) => request.body.measurements ?? []);
    const events = endpoint.requests.flatMap((request) => request.body.events ?? []);
    assert.deepEqual(
      measurements.map(({ type, values }) => ({ type, values })),
      [
        { type: 'page_load', values: { duration_ms: 124 } },
        { type: 'first_contentful_paint', values: { duration_ms: 45 } },
      ],
    );
    assert.equal(events.filter((event) => event.name === 'runtime_error').length, 9);
    assert.equal(events.filter((event) => event.name === 'unhandled_rejection').length, 1);
    for (const request of endpoint.requests) {
      assert.equal(request.path, '/collect');
      assert.equal(request.headers['content-type'], 'application/json');
      assert.equal(request.headers.authorization, undefined);
      assert.equal(request.headers.cookie, undefined);
      assert.equal(request.headers.referer, undefined);
      assert.deepEqual(request.body.meta.app, { name: 'ool-fe', environment: 'staging' });
      assert.equal(request.body.meta.sdk.name, 'faro-web');
      assert.match(request.body.meta.sdk.version, /^\d+\.\d+\.\d+/);
      assert.deepEqual(Object.keys(request.body.meta).sort(), ['app', 'sdk', 'session']);
      assert.match(request.body.meta.session.id, /^\w{10}$/);
      assert.equal(request.headers['x-faro-session-id'], request.body.meta.session.id);
      assert.equal(request.body.meta.session.id, endpoint.requests[0].body.meta.session.id);
      assert.deepEqual(
        Object.keys(request.body).sort(),
        request.body.events ? ['events', 'meta'] : ['measurements', 'meta'],
      );
      assert.deepEqual(
        Object.keys((request.body.events ?? request.body.measurements)[0]).sort(),
        request.body.events ? ['name', 'timestamp'] : ['timestamp', 'type', 'values'],
      );
      assert.doesNotMatch(JSON.stringify(request.body), /private|secret|example\.com/);
    }
  } finally {
    stop();
    await endpoint.close();
  }
});

test('stops exporting after a failed response without logging event details', async () => {
  const endpoint = await mockEndpoint(503);
  const target = browser();
  const warnings = [];
  const warn = console.warn;
  console.warn = (...args) => warnings.push(args);
  const stop = startBrowserTelemetry(endpoint.url, 'staging', target);
  try {
    target.dispatchEvent(new Event('load'));
    await waitFor(() => warnings.length === 1);
    target.dispatchEvent(new Event('error'));
    await new Promise((resolve) => setTimeout(resolve, 30));
    assert.ok(endpoint.requests.length <= 2);
    assert.deepEqual(warnings, [
      ['Browser telemetry export failed; telemetry is disabled for this page.'],
    ]);
  } finally {
    stop();
    console.warn = warn;
    await endpoint.close();
  }
});

test('rejects insecure or credential-bearing receiver URLs', () => {
  for (const url of [
    '',
    'http://example.com/collect',
    'https://user:secret@example.com/collect',
    'https://example.com/collect?token=secret',
    'https://example.com/collect#secret',
  ]) {
    assert.throws(() => startBrowserTelemetry(url, 'staging', browser()));
  }
  assert.throws(() =>
    startBrowserTelemetry('https://example.com/collect', 'private@example.com', browser()),
  );
});

test('reports an already-loaded page once and bounds invalid timings', async () => {
  const endpoint = await mockEndpoint();
  const target = browser();
  target.document.readyState = 'complete';
  target.performance.now = () => 999999;
  target.performance.getEntriesByName = () => [{ startTime: NaN }];
  const stop = startBrowserTelemetry(endpoint.url, 'staging', target);
  try {
    target.dispatchEvent(new Event('load'));
    await waitFor(() => endpoint.requests.length === 1);
    assert.equal(endpoint.requests[0].body.measurements[0].values.duration_ms, 60000);
  } finally {
    stop();
    await endpoint.close();
  }
});

test('reports buffered paint once and disconnects its observer', async () => {
  const endpoint = await mockEndpoint();
  const target = browser();
  target.performance.getEntriesByName = () => [];
  const original = globalThis.PerformanceObserver;
  let observer;
  globalThis.PerformanceObserver = class {
    constructor(callback) {
      this.callback = callback;
      observer = this;
    }
    observe(options) {
      assert.deepEqual(options, { type: 'paint', buffered: true });
    }
    disconnect() {
      this.disconnected = true;
    }
  };
  const stop = startBrowserTelemetry(endpoint.url, 'staging', target);
  try {
    const entry = {
      name: 'first-contentful-paint',
      startTime: 123.6,
      detail: 'private@example.com',
    };
    observer.callback({ getEntries: () => [entry, entry] });
    await waitFor(() => endpoint.requests.length === 1);
    assert.equal(endpoint.requests[0].body.measurements[0].values.duration_ms, 124);
    assert.equal(observer.disconnected, true);
    assert.doesNotMatch(JSON.stringify(endpoint.requests), /private@example\.com/);
  } finally {
    stop();
    globalThis.PerformanceObserver = original;
    await endpoint.close();
  }
});

test('stops observing events when disposed', async () => {
  const endpoint = await mockEndpoint();
  const target = browser();
  const stop = startBrowserTelemetry(endpoint.url, 'staging', target);
  try {
    stop();
    target.dispatchEvent(new Event('load'));
    target.dispatchEvent(new Event('error'));
    await new Promise((resolve) => setTimeout(resolve, 30));
    assert.equal(endpoint.requests.length, 0);
  } finally {
    await endpoint.close();
  }
});
