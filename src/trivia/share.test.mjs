import { test } from 'node:test';
import assert from 'node:assert/strict';
import { triviaShareText, triviaShareUrl } from './share.ts';

test('share text never gives the answer away, and mentions a streak', () => {
  assert.equal(
    triviaShareText(true, 1),
    'I got today’s Bible trivia right at Oasis of Life! Can you?',
  );
  assert.equal(
    triviaShareText(true, 5),
    'I got today’s Bible trivia right at Oasis of Life, 5 days in a row! Can you?',
  );
  assert.equal(
    triviaShareText(false, 0),
    'Today’s Bible trivia at Oasis of Life caught me out! Can you get it right?',
  );
});

test('the link goes to the trivia page', () => {
  assert.equal(triviaShareUrl('https://oasis.example/'), 'https://oasis.example/portal/trivia');
});
