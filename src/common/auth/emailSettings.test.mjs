import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server;
let settings;
let ApiError;
const originalFetch = globalThis.fetch;
const originalStorage = globalThis.sessionStorage;

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000';
  globalThis.sessionStorage = {
    getItem: () => JSON.stringify({ accessToken: 'access', refreshToken: 'refresh' }),
  };
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  });
  settings = await server.ssrLoadModule('/src/admin/auth/emailSettings.ts');
  ({ ApiError } = await server.ssrLoadModule('/src/common/auth/api/auth.ts'));
});

after(async () => {
  globalThis.fetch = originalFetch;
  globalThis.sessionStorage = originalStorage;
  await server?.close();
});

const values = {
  from: ' church@example.com ',
  provider: 'resend',
  apiKey: '',
  host: '',
  port: 587,
  secure: false,
  username: '',
  password: '',
  region: '',
  accessKeyId: '',
  secretAccessKey: '',
};
const response = {
  source: 'saved',
  from: 'church@example.com',
  provider: 'resend',
  apiKeyConfigured: true,
  host: null,
  port: null,
  secure: null,
  usernameConfigured: false,
  passwordConfigured: false,
};

test('payloads omit unchanged secrets and only send the selected provider fields', () => {
  assert.deepEqual(settings.emailSettingsPayload(values), {
    provider: 'resend',
    from: 'church@example.com',
  });
  assert.deepEqual(settings.emailSettingsPayload({ ...values, apiKey: ' new-key ' }), {
    provider: 'resend',
    from: 'church@example.com',
    apiKey: 'new-key',
  });
  const smtp = {
    ...values,
    provider: 'smtp',
    host: ' smtp.example.com ',
    username: ' admin ',
    password: ' pass ',
    apiKey: 'unused',
  };
  assert.deepEqual(settings.emailSettingsPayload(smtp), {
    provider: 'smtp',
    from: 'church@example.com',
    host: 'smtp.example.com',
    port: 587,
    secure: false,
    username: 'admin',
    password: ' pass ',
  });
  assert.deepEqual(settings.emailSettingsPayload({ ...smtp, username: '', password: '' }), {
    provider: 'smtp',
    from: 'church@example.com',
    host: 'smtp.example.com',
    port: 587,
    secure: false,
  });
});

test('SMTP validation checks hostname and port boundaries', () => {
  const smtp = { ...values, provider: 'smtp', host: 'smtp.example.com' };
  assert.equal(settings.emailSettingsSchema.safeParse(smtp).success, true);
  for (const host of ['', 'a/b', 'a'.repeat(254)])
    assert.equal(settings.emailSettingsSchema.safeParse({ ...smtp, host }).success, false);
  for (const port of [0, 65536, 1.5])
    assert.equal(settings.emailSettingsSchema.safeParse({ ...smtp, port }).success, false);
  assert.equal(settings.emailSettingsSchema.safeParse({ ...smtp, port: 1 }).success, true);
  assert.equal(settings.emailSettingsSchema.safeParse({ ...smtp, port: 65535 }).success, true);
});

test('credentials are preserved individually only for the same saved provider', () => {
  const smtp = {
    ...response,
    provider: 'smtp',
    usernameConfigured: true,
    passwordConfigured: false,
  };
  assert.equal(settings.canKeepCredential(smtp, 'smtp', 'username'), true);
  assert.equal(settings.canKeepCredential(smtp, 'smtp', 'password'), false);
  assert.equal(settings.canKeepCredential(smtp, 'resend', 'username'), false);
  assert.equal(
    settings.canKeepCredential({ ...smtp, source: 'environment' }, 'smtp', 'username'),
    false,
  );
  assert.equal(
    settings.canKeepCredential({ ...smtp, source: 'reconfiguration_required' }, 'smtp', 'username'),
    false,
  );
});

test('save errors redact entered credentials from messages and field errors', () => {
  const failure = new ApiError('Rejected secret-password', 400, {
    password: ['Invalid secret-password'],
    username: 'Invalid secret-user',
  });
  const redacted = settings.redactCredentialErrors(failure, {
    ...values,
    username: 'secret-user',
    password: 'secret-password',
  });
  assert.equal(redacted.message, 'Rejected [redacted]');
  assert.deepEqual(redacted.errors, {
    password: ['Invalid [redacted]'],
    username: 'Invalid [redacted]',
  });
  assert.equal(redacted.status, 400);
});

test('settings use separate authenticated endpoints and discard unexpected secret fields', async () => {
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, ...options });
    return new Response(
      JSON.stringify({
        data: {
          ...response,
          apiKey: 'unexpected',
          username: 'unexpected',
          password: 'unexpected',
          ...(url.endsWith('newsletter-email')
            ? { provider: 'sendgrid', blockingCampaignIds: ['campaign-1'] }
            : {}),
        },
      }),
      { status: 200 },
    );
  };
  const auth = await settings.getEmailSettings();
  await settings.saveEmailSettings(values);
  const newsletter = await settings.getNewsletterEmailSettings();
  await settings.saveNewsletterEmailSettings({
    ...values,
    provider: 'sendgrid',
  });
  assert.equal(requests[0].url, 'http://localhost:3000/settings/auth-email');
  assert.equal(requests[1].method, 'PUT');
  assert.equal(requests[1].headers.Authorization, 'Bearer access');
  assert.deepEqual(JSON.parse(requests[1].body), {
    provider: 'resend',
    from: 'church@example.com',
  });
  assert.equal(requests[2].url, 'http://localhost:3000/settings/newsletter-email');
  assert.deepEqual(JSON.parse(requests[3].body), {
    provider: 'sendgrid',
    from: 'church@example.com',
  });
  assert.deepEqual(newsletter.blockingCampaignIds, ['campaign-1']);
  for (const result of [auth, newsletter])
    for (const field of ['apiKey', 'username', 'password']) assert.equal(field in result, false);
});

test('invalid newsletter settings responses are rejected', async () => {
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        data: { ...response, provider: 'unknown', blockingCampaignIds: [] },
      }),
    );
  await assert.rejects(settings.getNewsletterEmailSettings(), /invalid email settings/);
});

test('newsletter reconfiguration-required responses remain visible', async () => {
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        data: {
          ...response,
          source: 'reconfiguration_required',
          blockingCampaignIds: [],
        },
      }),
    );
  assert.equal((await settings.getNewsletterEmailSettings()).source, 'reconfiguration_required');
});
