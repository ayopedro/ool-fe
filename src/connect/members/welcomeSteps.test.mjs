import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstStep, savesProfile, stepFields, welcomeSteps } from './welcomeSteps.ts';

test('one question per step, profile first', () => {
  assert.deepEqual(welcomeSteps(false), [
    'photo',
    'gender',
    'birthday',
    'age',
    'emails',
    'departments',
    'fellowship',
    'groups',
  ]);
  assert.deepEqual(welcomeSteps(true), ['photo', 'gender', 'birthday', 'age', 'emails']);
});

test('someone who saved their profile carries on from departments', () => {
  assert.equal(welcomeSteps(false)[firstStep(false, true)], 'departments');
  assert.equal(firstStep(false, false), 0);
  assert.equal(firstStep(true, true), 0);
});

test('the profile saves on leaving the emails question; gender, birthday and age range are checked', () => {
  assert.equal(savesProfile('emails'), true);
  assert.equal(savesProfile('birthday'), false);
  assert.deepEqual(stepFields('gender'), ['gender']);
  assert.deepEqual(stepFields('birthday'), ['birthMonth', 'birthDay']);
  assert.deepEqual(stepFields('age'), ['ageBand']);
  assert.deepEqual(stepFields('photo'), []);
});
