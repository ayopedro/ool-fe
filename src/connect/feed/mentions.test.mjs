import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'silent',
});
const { activeMentionQuery, encodeMentions, parseMentions, plainMentions } =
  await server.ssrLoadModule('/src/connect/feed/mentions.ts');
await server.close();

const ada = { id: '0d9f2c3e-1111-4a5b-8c9d-000000000001', name: 'Ada Bello' };
const ad = { id: '0d9f2c3e-1111-4a5b-8c9d-000000000002', name: 'Ada' };

test('encodes the mentions still in the draft, longest names first', () => {
  const text = encodeMentions('Happy birthday @Ada Bello! Thanks @Ada and @Tobi', [ad, ada]);
  assert.equal(text, `Happy birthday @[Ada Bello](${ada.id})! Thanks @[Ada](${ad.id}) and @Tobi`);
});

test('does not encode a name that is only the start of a longer word', () => {
  assert.equal(encodeMentions('@Adam is here', [ad]), '@Adam is here');
});

test('parses stored text into plain runs and mentions', () => {
  const segments = parseMentions(`Hi @[Ada Bello](${ada.id}), welcome`);
  assert.deepEqual(segments, [
    { text: 'Hi ' },
    { text: '@Ada Bello', mention: ada },
    { text: ', welcome' },
  ]);
  assert.equal(plainMentions(`Hi @[Ada Bello](${ada.id})`), 'Hi @Ada Bello');
});

test('finds the @query being typed', () => {
  assert.deepEqual(activeMentionQuery('Hello @Ad', 9), {
    start: 6,
    query: 'Ad',
  });
  assert.deepEqual(activeMentionQuery('@', 1), { start: 0, query: '' });
  assert.deepEqual(activeMentionQuery('Hi @Ada Be', 10), {
    start: 3,
    query: 'Ada Be',
  });
  assert.equal(activeMentionQuery('email@example', 13), null);
  assert.equal(activeMentionQuery('Hi @Ada  ', 9), null);
});
