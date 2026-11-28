import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { gradeQuiz, type Lesson } from '../sunday-school/lessons'

export function PracticeQuiz({ lesson }: { lesson: Lesson }) {
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [score, setScore] = useState<number | null>(null)
  const [error, setError] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = gradeQuiz(lesson.questions, answers)
    if (result === null) {
      setError('Choose an answer for every question before checking your answers.')
      return
    }
    setError('')
    setScore(result)
  }

  return (
    <div className="school-quiz">
      <Link className="link" to="/portal/sunday-school">All practice quizzes</Link>
      <h1>{lesson.title}</h1>
      <p className="school-lead">Practice quiz · {lesson.scripture}</p>
      <p className="school-notice">This quiz is a public preview. Answers stay on this page and are not saved or sent.</p>
      <form onSubmit={submit} noValidate>
        {lesson.questions.map((question, index) => (
          <fieldset className="school-question" key={question.id}>
            <legend><span>Question {index + 1}</span>{question.prompt}</legend>
            {question.options.map((option, optionIndex) => (
              <label className="school-option" key={option}>
                <input type="radio" name={question.id} checked={answers[question.id] === optionIndex} onChange={() => { setAnswers({ ...answers, [question.id]: optionIndex }); setScore(null); setError('') }} />
                <span>{option}</span>
              </label>
            ))}
            {score !== null && <p className="school-feedback"><strong>{answers[question.id] === question.correct ? 'Correct.' : 'Not quite.'}</strong> {question.explanation}</p>}
          </fieldset>
        ))}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" type="submit">Check answers</button>
        {score !== null && <div className="school-result" role="status"><strong>{score} of {lesson.questions.length} correct</strong><p>Practice only. Your result has not been saved.</p><button className="link" type="button" onClick={() => { setAnswers({}); setScore(null); setError('') }}>Try again</button></div>}
      </form>
    </div>
  )
}
