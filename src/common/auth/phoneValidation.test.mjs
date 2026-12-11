import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server;
let optionalPhoneField;

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  });
  ({ optionalPhoneField } = await server.ssrLoadModule('/src/common/auth/formSchemas.ts'));
});

after(async () => {
  await server?.close();
});

test('accepts empty optional values and valid UK and international numbers', () => {
  for (const phone of ['', '   ', '020 7946 0018', '+1 202 555 0123', '  +44 20 7946 0018  ']) {
    assert.equal(optionalPhoneField.safeParse(phone).success, true, phone);
  }
});

test('rejects invalid numbers, extensions, extraneous text and overly long input', () => {
  for (const phone of [
    '123',
    '020 7946 0018 ext. 123',
    'call 020 7946 0018',
    '+999123456789',
    ' '.repeat(41),
  ]) {
    assert.equal(optionalPhoneField.safeParse(phone).success, false, phone);
  }
});
