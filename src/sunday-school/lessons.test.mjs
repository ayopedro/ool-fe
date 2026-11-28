import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { gradeQuiz, lessons } from './lessons.ts'

test('practice quiz requires an answer for every question', () => {
  const questions = lessons[0].questions
  assert.equal(gradeQuiz(questions, {}), null)
  assert.equal(gradeQuiz(questions, { [questions[0].id]: 0, [questions[1].id]: 99 }), null)
})

test('practice quiz counts correct and incorrect answers', () => {
  const questions = lessons[0].questions
  assert.equal(gradeQuiz(questions, { [questions[0].id]: 0, [questions[1].id]: 1 }), 1)
  assert.equal(gradeQuiz(questions, { [questions[0].id]: 0, [questions[1].id]: 0 }), 2)
})
