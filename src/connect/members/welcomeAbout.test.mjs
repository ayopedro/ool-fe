import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server, about;

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  });
  about = await server.ssrLoadModule('/src/connect/members/welcomeAbout.ts');
});

after(async () => {
  await server?.close();
});

const valid = { gender: 'FEMALE', dateOfBirth: '1990-04-02', celebrationsVisible: false };

test('gender and date of birth are both required, and gender can be "prefer not to say"', () => {
  assert.equal(about.aboutSchema.safeParse(valid).success, true);
  assert.equal(about.aboutSchema.safeParse({ ...valid, gender: undefined }).success, false);
  assert.equal(about.aboutSchema.safeParse({ ...valid, gender: 'UNSPECIFIED' }).success, true);
  assert.equal(about.aboutSchema.safeParse({ ...valid, dateOfBirth: '' }).success, false);
});

test('they must be 15 or older', () => {
  const young = new Date();
  young.setFullYear(young.getFullYear() - 10);
  const dateOfBirth = young.toLocaleDateString('en-CA');
  assert.equal(about.aboutSchema.safeParse({ ...valid, dateOfBirth }).success, false);
});

test('sharing their birthday starts off', () => {
  assert.equal(about.aboutDefaults(null).celebrationsVisible, false);
  assert.equal(about.aboutDefaults({ gender: 'UNSPECIFIED' }).gender, undefined);
});

test('a date of birth already saved is not sent again', () => {
  assert.deepEqual(about.aboutChanges(valid, { dateOfBirth: '1990-04-02' }), {
    gender: 'FEMALE',
    celebrationsVisible: false,
  });
  assert.deepEqual(about.aboutChanges(valid, null), {
    gender: 'FEMALE',
    celebrationsVisible: false,
    dateOfBirth: '1990-04-02',
  });
});

test('members already set up are asked only when their date of birth is missing', () => {
  const { needsAbout } = about;
  assert.equal(needsAbout(null), false);
  assert.equal(needsAbout({ gender: 'UNSPECIFIED', dateOfBirth: '1990-04-02' }), false);
  assert.equal(needsAbout({ gender: 'MALE', dateOfBirth: null }), true);
  assert.equal(needsAbout({ gender: 'MALE', dateOfBirth: '1990-04-02' }), false);
});
