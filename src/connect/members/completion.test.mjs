import { test } from 'node:test';
import assert from 'node:assert/strict';
import { completionPercent, completionSteps } from './completion.ts';

const empty = { photoUrl: null, phone: '', gender: null, dateOfBirth: null };

test('an empty profile has four steps to do', () => {
  const steps = completionSteps({ ...empty, fellowship: false });
  assert.deepEqual(
    steps.map((step) => step.done),
    [false, false, false, false],
  );
  assert.equal(completionPercent(steps), 0);
});

test('the about step is done once the birthday is in, even when gender is prefer not to say', () => {
  const unset = completionSteps({
    ...empty,
    gender: 'UNSPECIFIED',
    dateOfBirth: '1990-04-01',
    fellowship: false,
  });
  assert.equal(unset.find((step) => step.key === 'about').done, true);
  const half = completionSteps({ ...empty, gender: 'MALE', fellowship: false });
  assert.equal(half.find((step) => step.key === 'about').done, false);
  const both = completionSteps({
    ...empty,
    gender: 'MALE',
    dateOfBirth: '1990-04-01',
    fellowship: false,
  });
  assert.equal(both.find((step) => step.key === 'about').done, true);
});

test('a full profile is complete', () => {
  const steps = completionSteps({
    photoUrl: 'https://example.test/me.jpg',
    phone: '07700 900000',
    gender: 'FEMALE',
    dateOfBirth: '1990-04-01',
    fellowship: true,
  });
  assert.equal(completionPercent(steps), 100);
  assert.equal(completionPercent(steps.slice(0, 3).concat({ ...steps[3], done: false })), 75);
});

test('a house fellowship counts, not departments or groups', () => {
  const steps = completionSteps({ ...empty, fellowship: true });
  assert.equal(steps.find((step) => step.key === 'fellowship').done, true);
  assert.equal(steps.find((step) => step.key === 'fellowship').label, 'Join a house fellowship');
});
