import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server, api;
before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000';
  server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  api = await server.ssrLoadModule('/src/common/sunday-school/quizApi.ts');
});
after(async () => {
  await server?.close();
});

test('the editor explains what is wrong with a question set', () => {
  assert.deepEqual(
    api.editorProblems([
      {
        prompt: 'Who built the ark?',
        options: ['Noah', 'Moses'],
        correctIndex: 0,
        explanation: null,
      },
    ]),
    [],
  );
  assert.deepEqual(
    api.editorProblems([{ prompt: ' ', options: ['Noah'], correctIndex: 2, explanation: null }]),
    [
      'Question 1 needs a question.',
      'Question 1 needs at least two answers.',
      'Question 1 needs a correct answer.',
    ],
  );
  assert.deepEqual(
    api.editorProblems([
      { prompt: 'Q', options: ['Yes', ' yes', ''], correctIndex: 0, explanation: null },
    ]),
    ['Question 1 has an empty answer.', 'Question 1 has duplicate answers.'],
  );
});
