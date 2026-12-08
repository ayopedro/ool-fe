import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { mergeLessons, sortLessons } from './manualsMerge.ts';

const lesson = (id, startYear, position, source, createdAt = '2026-01-01') => ({
  id,
  title: id,
  startYear,
  position,
  createdAt,
  source,
});

test('the content editor version of a lesson replaces the old one', () => {
  const merged = mergeLessons(
    [lesson('a', 2026, 1, 'editor')],
    [lesson('a', 2026, 1, 'oasis-connect'), lesson('b', 2026, 2, 'oasis-connect')],
  );
  assert.deepEqual(
    merged.map((item) => `${item.id}:${item.source}`),
    ['a:editor', 'b:oasis-connect'],
  );
});

test('lessons are listed newest year first, then by order', () => {
  const sorted = sortLessons([
    lesson('x', 2025, 1, 'editor'),
    lesson('y', 2026, 2, 'editor'),
    lesson('z', 2026, 1, 'editor'),
  ]);
  assert.deepEqual(
    sorted.map((item) => item.id),
    ['z', 'y', 'x'],
  );
});
