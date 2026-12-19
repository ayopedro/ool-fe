import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server, celebrations;

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000';
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  });
  celebrations = await server.ssrLoadModule('/src/common/feed/celebrations.ts');
});

after(() => server.close());

const member = {
  memberId: 'm1',
  firstName: 'Ada',
  lastName: 'Bello',
  name: 'Ada Bello',
  type: 'BIRTHDAY',
  month: 12,
  day: 20,
  date: '2026-12-20',
  daysAway: 5,
};
const child = {
  childId: 'c1',
  firstName: 'Kemi',
  lastName: 'Ade',
  name: 'Kemi Ade',
  month: 12,
  day: 16,
  date: '2026-12-16',
  daysAway: 0,
  parents: [
    { memberId: 'p1', name: 'Ayo Ade' },
    { memberId: 'p2', name: 'Bisi Ade' },
  ],
  mine: false,
};

test('merges shared children’s birthdays in date order, linked to their first parent', () => {
  const [first, second] = celebrations.mergeCelebrations([member], [child]);
  assert.equal(first.name, 'Kemi Ade');
  assert.equal(first.memberId, 'p1');
  assert.equal(celebrations.celebrationKey(first), 'child-c1');
  assert.equal(second.memberId, 'm1');
});

test('skips a child with no parents to send wishes to', () => {
  assert.deepEqual(celebrations.mergeCelebrations([], [{ ...child, parents: [] }]), []);
});

test('labels a child’s birthday with their parents', () => {
  const [item] = celebrations.mergeCelebrations([], [child]);
  assert.equal(celebrations.celebrationLabel(item), 'Birthday · Ayo Ade & Bisi Ade’s child');
  const [mine] = celebrations.mergeCelebrations([], [{ ...child, mine: true }]);
  assert.equal(celebrations.celebrationLabel(mine), 'Your child’s birthday');
});

test('sends a child’s wishes to their first parent', () => {
  const [item] = celebrations.mergeCelebrations([], [child]);
  assert.deepEqual(celebrations.wishesMentions(item), [{ id: 'p1', name: 'Ayo Ade' }]);
  assert.match(celebrations.wishesFor(item), /^Happy birthday to Kemi, @Ayo Ade!/);
  assert.deepEqual(celebrations.wishesMentions(member), [{ id: 'm1', name: 'Ada Bello' }]);
});

test('a couple’s anniversary wishes tag both, and it’s theirs to both', () => {
  const couple = {
    memberId: 'm1',
    firstName: 'Ada',
    lastName: 'Bello',
    name: 'Ada & Tobi Bello',
    type: 'WEDDING_ANNIVERSARY',
    month: 12,
    day: 2,
    date: '2026-12-02',
    daysAway: 0,
    partner: { memberId: 'm2', firstName: 'Tobi', lastName: 'Bello' },
  };
  assert.deepEqual(celebrations.wishesMentions(couple), [
    { id: 'm1', name: 'Ada Bello' },
    { id: 'm2', name: 'Tobi Bello' },
  ]);
  assert.equal(
    celebrations.wishesFor(couple),
    'Happy anniversary, @Ada Bello and @Tobi Bello! 💍 May God keep strengthening your marriage.',
  );
  assert.equal(celebrations.isOwnCelebration(couple, 'm2'), true);
  assert.equal(celebrations.isOwnCelebration(couple, 'm3'), false);
});

test('a parent’s own birthday is theirs, their child’s is not', () => {
  const [item] = celebrations.mergeCelebrations([], [child]);
  assert.equal(celebrations.isOwnCelebration(item, 'p1'), false);
  assert.equal(celebrations.isOwnCelebration(member, 'm1'), true);
});
