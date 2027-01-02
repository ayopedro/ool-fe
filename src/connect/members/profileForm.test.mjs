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

const filled = {
  firstName: 'Grace',
  lastName: 'Evans',
  phone: '',
  birthMonth: '4',
  birthDay: '2',
  ageBand: 'AGE_25_34',
};

test('the profile form accepts prefer not to say as a gender', () => {
  const values = { ...profile.empty, ...filled };
  assert.equal(profile.schema.safeParse({ ...values, gender: 'UNSPECIFIED' }).success, true);
  assert.equal(profile.schema.safeParse({ ...values, gender: 'FEMALE' }).success, true);
});

test('a birthday, with both parts, and an age range are required', () => {
  const values = { ...profile.empty, ...filled };
  assert.equal(profile.schema.safeParse(values).success, true);
  assert.equal(
    profile.schema.safeParse({ ...values, birthMonth: '', birthDay: '' }).success,
    false,
  );
  assert.equal(profile.schema.safeParse({ ...values, birthDay: '' }).success, false);
  assert.equal(profile.schema.safeParse({ ...values, ageBand: 'AGE_25_34' }).success, true);
  assert.equal(profile.schema.safeParse({ ...values, ageBand: '' }).success, false);
  assert.equal(profile.schema.safeParse({ ...values, ageBand: 'AGE_99' }).success, false);
});

test('a saved birthday fills the form without a year', () => {
  const form = profile.toForm({
    firstName: 'Grace',
    lastName: 'Evans',
    phone: null,
    gender: 'FEMALE',
    birthday: '12-08',
    ageBand: 'AGE_35_44',
  });
  assert.equal(form.birthMonth, '12');
  assert.equal(form.birthDay, '8');
  assert.equal(form.ageBand, 'AGE_35_44');
});

test('a title is optional, and must be one from the list', () => {
  const values = { ...profile.empty, ...filled, lastName: 'Hughes' };
  const parse = (title) => profile.schema.safeParse({ ...values, title }).success;
  assert.equal(parse(''), true);
  assert.equal(parse('Deaconess'), true);
  assert.equal(parse('Very Rev’d'), false);
});

test('a saved title not on the list shows as no title', () => {
  const form = profile.toForm({ firstName: 'Grace', lastName: 'Hughes', title: 'Chief' });
  assert.equal(form.title, '');
});

test('a new profile hides email and phone, and is not addressed by title', () => {
  assert.equal(profile.empty.emailVisible, false);
  assert.equal(profile.empty.phoneVisible, false);
  assert.equal(profile.empty.addressByTitle, false);
});
