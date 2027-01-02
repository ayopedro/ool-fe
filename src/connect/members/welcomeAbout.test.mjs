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

const valid = {
  gender: 'FEMALE',
  birthMonth: '4',
  birthDay: '2',
  ageBand: 'AGE_35_44',
  celebrationsVisible: false,
};

test('gender, birthday and age range are required, and gender can be "prefer not to say"', () => {
  const parse = (values) => about.aboutSchema.safeParse({ ...valid, ...values }).success;
  assert.equal(parse({}), true);
  assert.equal(parse({ gender: undefined }), false);
  assert.equal(parse({ gender: 'UNSPECIFIED' }), true);
  assert.equal(parse({ birthMonth: '', birthDay: '' }), false);
  assert.equal(parse({ birthDay: '' }), false);
  assert.equal(parse({ ageBand: undefined }), false);
});

test('the birthday must be a real day, 29 February included', () => {
  const parse = (birthMonth, birthDay) =>
    about.aboutSchema.safeParse({ ...valid, birthMonth, birthDay }).success;
  assert.equal(parse('2', '29'), true);
  assert.equal(parse('2', '30'), false);
  assert.equal(parse('4', '31'), false);
});

test('sharing their birthday starts off, and what is saved fills the form', () => {
  assert.equal(about.aboutDefaults(null).celebrationsVisible, false);
  assert.equal(about.aboutDefaults({ gender: 'UNSPECIFIED' }).gender, undefined);
  assert.deepEqual(
    about.aboutDefaults({ gender: 'MALE', birthday: '03-14', ageBand: 'AGE_18_24' }),
    {
      gender: 'MALE',
      birthMonth: '3',
      birthDay: '14',
      ageBand: 'AGE_18_24',
      celebrationsVisible: false,
    },
  );
});

test('only the day, month and age range are sent, never a year', () => {
  assert.deepEqual(about.aboutChanges(valid), {
    gender: 'FEMALE',
    birthday: '04-02',
    ageBand: 'AGE_35_44',
    celebrationsVisible: false,
  });
});

test('members already set up are asked when their birthday or age range is missing', () => {
  const { needsAbout } = about;
  assert.equal(needsAbout(null), false);
  assert.equal(needsAbout({ birthday: '04-02', ageBand: 'AGE_35_44' }), false);
  assert.equal(needsAbout({ birthday: null, ageBand: 'AGE_35_44' }), true);
  assert.equal(needsAbout({ birthday: '04-02', ageBand: null }), true);
});

test('a missing birthday is reported before the age range is chosen', () => {
  const result = about.aboutSchema.safeParse({
    ...valid,
    birthMonth: '',
    birthDay: '',
    ageBand: undefined,
  });
  const paths = result.error.issues.map((issue) => issue.path.join('.'));
  assert.ok(paths.includes('birthMonth'));
});
