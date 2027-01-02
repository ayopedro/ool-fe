import assert from 'node:assert/strict';
import test from 'node:test';
import { greetingName } from './titles.ts';

test('members are greeted by their title only when they asked to be', () => {
  const david = { firstName: 'David', title: 'Deacon' };
  assert.equal(greetingName({ ...david, addressByTitle: true }), 'Deacon David');
  assert.equal(greetingName({ ...david, addressByTitle: false }), 'David');
  assert.equal(greetingName({ firstName: 'Ruth', title: null, addressByTitle: true }), 'Ruth');
  // Older servers send neither.
  assert.equal(greetingName({ firstName: 'Ruth' }), 'Ruth');
});
