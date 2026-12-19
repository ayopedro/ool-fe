import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server, profile;

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  });
  profile = await server.ssrLoadModule('/src/connect/members/profileForm.ts');
});

after(async () => {
  await server?.close();
});

const filled = { firstName: 'Grace', lastName: 'Eze', phone: '', dateOfBirth: '1990-04-02' };

test('the profile form accepts prefer not to say as a gender', () => {
  const values = { ...profile.empty, ...filled };
  assert.equal(profile.schema.safeParse({ ...values, gender: 'UNSPECIFIED' }).success, true);
  assert.equal(profile.schema.safeParse({ ...values, gender: 'FEMALE' }).success, true);
});
