import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server;
let settings;
let suppressions;

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  settings = await server.ssrLoadModule('/src/admin/auth/emailSettings.ts');
  suppressions = await server.ssrLoadModule('/src/admin/dashboard/emailSuppressions.ts');
});

after(async () => {
  await server?.close();
});

const base = {
  provider: 'ses',
  from: 'Oasis of Life <info@example.org>',
  apiKey: '',
  host: '',
  port: 587,
  secure: false,
  username: '',
  password: '',
  region: 'eu-west-2',
  accessKeyId: '',
  secretAccessKey: '',
};

test('sends only the SES region and any keys being replaced', () => {
  assert.deepEqual(settings.emailSettingsPayload(base), {
    provider: 'ses',
    from: 'Oasis of Life <info@example.org>',
    region: 'eu-west-2',
  });
  assert.deepEqual(
    settings.emailSettingsPayload({
      ...base,
      accessKeyId: ' AKIAEXAMPLEEXAMPLE12 ',
      secretAccessKey: 'secret',
    }),
    {
      provider: 'ses',
      from: 'Oasis of Life <info@example.org>',
      region: 'eu-west-2',
      accessKeyId: 'AKIAEXAMPLEEXAMPLE12',
      secretAccessKey: 'secret',
    },
  );
});

test('checks the SES region and access key ID', () => {
  assert.ok(settings.emailSettingsSchema.safeParse(base).success);
  const bad = settings.emailSettingsSchema.safeParse({
    ...base,
    region: 'london',
    accessKeyId: 'not-a-key',
  });
  assert.equal(bad.success, false);
  assert.deepEqual(bad.error.issues.map((issue) => issue.path[0]).sort(), [
    'accessKeyId',
    'region',
  ]);
});

test('keeps saved SES keys only for SES', () => {
  const saved = {
    source: 'saved',
    provider: 'ses',
    accessKeyIdConfigured: true,
    secretAccessKeyConfigured: true,
  };
  assert.equal(settings.canKeepCredential(saved, 'ses', 'secretAccessKey'), true);
  assert.equal(settings.canKeepCredential(saved, 'smtp', 'secretAccessKey'), false);
});

test('hides SES secrets in error messages', () => {
  const error = settings.redactCredentialErrors(new Error('bad key secret-value'), {
    ...base,
    secretAccessKey: 'secret-value',
  });
  assert.equal(error.message, 'bad key [redacted]');
});

test('says why an address is blocked', () => {
  assert.match(suppressions.suppressionReason({ reason: 'BOUNCE', detail: null }), /Bounced/);
  assert.match(suppressions.suppressionReason({ reason: 'COMPLAINT', detail: 'abuse' }), /spam/);
});
