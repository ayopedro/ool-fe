import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server;
let api;
let campaigns;
const originalFetch = globalThis.fetch;
const originalLocalStorage = globalThis.localStorage;
const originalSessionStorage = globalThis.sessionStorage;

function storage() {
  const values = new Map();
  return {
    get length() {
      return values.size;
    },
    key: (index) => [...values.keys()][index] ?? null,
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
  };
}

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000';
  globalThis.localStorage = storage();
  globalThis.sessionStorage = storage();
  globalThis.sessionStorage.setItem(
    'ool-auth-tokens',
    JSON.stringify({ accessToken: 'access', refreshToken: 'refresh' }),
  );
  server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
  });
  api = await server.ssrLoadModule('/src/common/newsletter/api/newsletter.ts');
  campaigns = await server.ssrLoadModule('/src/admin/newsletter/campaigns.ts');
});

after(async () => {
  globalThis.fetch = originalFetch;
  globalThis.localStorage = originalLocalStorage;
  globalThis.sessionStorage = originalSessionStorage;
  await server?.close();
});

test('campaign requests use stable IDs and acknowledge retry risk', async () => {
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, ...options });
    return new Response(JSON.stringify({ data: { campaignId: 'request-1' } }), {
      status: 202,
    });
  };
  await api.sendNewsletter('document', 'revision', 'request-1');
  await api.getCampaign('request-1');
  await api.retryCampaign('request-1', 'retry-1');
  await api.cancelCampaign('request-1');
  assert.deepEqual(JSON.parse(requests[0].body), {
    documentId: 'document',
    revision: 'revision',
    requestId: 'request-1',
  });
  assert.equal(requests[1].url, 'http://localhost:3000/newsletter/campaigns/request-1');
  assert.deepEqual(JSON.parse(requests[2].body), {
    requestId: 'retry-1',
    acknowledgePossibleDuplicates: true,
  });
  assert.equal(requests[3].url, 'http://localhost:3000/newsletter/campaigns/request-1/cancel');
  assert.equal(requests[3].method, 'POST');
  assert.equal(requests[3].body, undefined);
  assert.ok(requests.every((request) => request.headers.Authorization === 'Bearer access'));
});

test('campaign and retry IDs survive reload and are isolated by administrator', () => {
  const record = {
    documentId: 'document',
    revision: 'revision',
    requestId: 'request-1',
    campaignId: 'request-1',
    retryRequestId: 'retry-1',
  };
  campaigns.saveCampaign('admin-1', record);
  assert.deepEqual(campaigns.readCampaigns('admin-1'), [record]);
  assert.deepEqual(campaigns.readCampaigns('admin-2'), []);
  campaigns.removeCampaign('admin-1', 'request-1');
  assert.deepEqual(campaigns.readCampaigns('admin-1'), []);
});

test('invalid saved campaign data blocks recovery instead of being silently discarded', () => {
  globalThis.localStorage.setItem('ool-newsletter-campaign:admin-1:request-1', '{}');
  assert.throws(() => campaigns.readCampaigns('admin-1'), /invalid/);
  globalThis.localStorage.removeItem('ool-newsletter-campaign:admin-1:request-1');
});
