import assert from 'node:assert/strict';
import test from 'node:test';
import { parseEmphasis, plainEmphasis } from './emphasis.ts';

test('bold pairs become bold segments', () => {
  assert.deepEqual(parseEmphasis('As the Lord has declared **2027 our Year**, I pray'), [
    { text: 'As the Lord has declared ', bold: false },
    { text: '2027 our Year', bold: true },
    { text: ', I pray', bold: false },
  ]);
});

test('a stray or empty pair, or one across lines, stays as typed', () => {
  for (const text of ['5 ** 2', '****', '** spaced **', '**one\ntwo**'])
    assert.deepEqual(parseEmphasis(text), [{ text, bold: false }]);
});

test('previews drop the markers', () => {
  assert.equal(plainEmphasis('A **bold** and **another** word'), 'A bold and another word');
});
