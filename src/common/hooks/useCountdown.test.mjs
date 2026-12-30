import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server;
let countdown;

before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
  countdown = await server.ssrLoadModule('/src/common/hooks/useCountdown.ts');
});

after(async () => {
  await server?.close();
});

test('the resend wait counts whole seconds up and never shows zero early', () => {
  const { secondsLeft } = countdown;
  assert.equal(secondsLeft(61_000, 1_000), 60);
  assert.equal(secondsLeft(61_000, 1_001), 60);
  assert.equal(secondsLeft(61_000, 60_999), 1);
  assert.equal(secondsLeft(61_000, 61_000), 0);
  assert.equal(secondsLeft(61_000, 90_000), 0);
});

test('the wait reads as minutes and seconds', () => {
  const { formatWait, CODE_RESEND_SECONDS } = countdown;
  assert.equal(formatWait(CODE_RESEND_SECONDS), '1:00');
  assert.equal(formatWait(42), '0:42');
  assert.equal(formatWait(5), '0:05');
});
