import { useEffect, useState } from 'react'
import { Loading } from './Loading'
import { toast } from 'sonner'
import { ArrowDown, ArrowUp, Check, Plus, Trash2, X } from 'lucide-react'
import { editorProblems, getAdminQuiz, getQuizResults, saveQuiz } from '../sunday-school/quizApi'
import type { EditableQuestion, QuizResult } from '../sunday-school/quizApi'
import { Modal } from './Modal'
import { useConfirmation } from './Confirmation'
import './QuizEditorModal.css'

const blank = (): EditableQuestion => ({ prompt: '', options: ['', ''], correctIndex: 0, explanation: '' })
const MAX_OPTIONS = 6
const MAX_QUESTIONS = 30

export function QuizEditorModal({ lessonId, lessonTitle, onClose, onSaved }: { lessonId: string; lessonTitle: string; onClose: () => void; onSaved?: (count: number) => void }) {
  const [tab, setTab] = useState<'questions' | 'results'>('questions')
  const [questions, setQuestions] = useState<EditableQuestion[] | null>(null)
  const [results, setResults] = useState<QuizResult[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [dirty, setDirty] = useState(false)
  const confirm = useConfirmation()

  useEffect(() => {
    let active = true
    getAdminQuiz(lessonId).then((quiz) => {
      if (active) setQuestions(quiz.questions.length ? quiz.questions.map(({ prompt, options, correctIndex, explanation }) => ({ prompt, options, correctIndex, explanation: explanation ?? '' })) : [blank()])
    }).catch((failure: unknown) => { if (active) setError(failure instanceof Error ? failure.message : 'The quiz could not be loaded.') })
    return () => { active = false }
  }, [lessonId])

  useEffect(() => {
    if (tab !== 'results' || results) return
    let active = true
    getQuizResults(lessonId).then((value) => { if (active) setResults(value) }).catch((failure: unknown) => { if (active) toast.error(failure instanceof Error ? failure.message : 'Results could not be loaded.') })
    return () => { active = false }
  }, [tab, results, lessonId])

  function update(index: number, change: (question: EditableQuestion) => EditableQuestion) {
    setDirty(true)
    setQuestions((current) => current?.map((question, position) => position === index ? change(question) : question) ?? null)
  }

  function move(index: number, by: number) {
    setDirty(true)
    setQuestions((current) => {
      if (!current) return current
      const next = [...current]
      const [item] = next.splice(index, 1)
      next.splice(index + by, 0, item)
      return next
    })
  }

  async function save() {
    if (!questions || busy) return
    const filled = questions.filter((question) => question.prompt.trim() || question.options.some((option) => option.trim()))
    const problems = editorProblems(filled)
    if (problems.length) { toast.error(problems[0]); return }
    setBusy(true)
    try {
      const saved = await saveQuiz(lessonId, filled.map((question) => ({ ...question, explanation: question.explanation?.trim() || null })))
      toast.success(saved.questions.length ? `Quiz saved with ${saved.questions.length} ${saved.questions.length === 1 ? 'question' : 'questions'}.` : 'Quiz removed.')
      setDirty(false)
      onSaved?.(saved.questions.length)
      onClose()
    } catch (failure) { toast.error(failure instanceof Error ? failure.message : 'The quiz could not be saved.') } finally { setBusy(false) }
  }

  async function close() {
    if (dirty && !await confirm({ message: 'Discard your unsaved quiz changes?', confirmLabel: 'Discard' })) return
    onClose()
  }

  return <Modal open size="large" title="Lesson quiz" description={lessonTitle} onClose={() => { void close() }}
    footer={tab === 'questions' ? <>
      <span className="quiz-editor-count">{questions?.length ?? 0} of {MAX_QUESTIONS} questions</span>
      <button className="btn btn-ghost btn-small" type="button" onClick={() => { void close() }}>Cancel</button>
      <button className="btn btn-small" type="button" disabled={busy || !questions} onClick={() => { void save() }}>{busy ? 'Saving…' : 'Save quiz'}</button>
    </> : <button className="btn btn-ghost btn-small" type="button" onClick={() => { void close() }}>Close</button>}>
    <div className="directory-filters quiz-editor-tabs" role="tablist" aria-label="Quiz sections">
      <button type="button" role="tab" aria-selected={tab === 'questions'} aria-pressed={tab === 'questions'} onClick={() => setTab('questions')}>Questions</button>
      <button type="button" role="tab" aria-selected={tab === 'results'} aria-pressed={tab === 'results'} onClick={() => setTab('results')}>Results</button>
    </div>
    {error ? <p className="error" role="alert">{error}</p>
      : tab === 'results' ? (!results ? <Loading>Loading results…</Loading>
        : results.length === 0 ? <p className="quiz-editor-empty">No one has taken this quiz yet.</p>
          : <div className="quiz-results-wrap"><table className="quiz-results">
            <thead><tr><th scope="col">Member</th><th scope="col">Best score</th><th scope="col">Attempts</th><th scope="col">Last taken</th></tr></thead>
            <tbody>{results.map((row) => <tr key={row.name + row.lastAttemptAt}>
              <th scope="row">{row.name}</th>
              <td><span className="quiz-results-score"><span style={{ width: `${(row.best.score / row.best.total) * 100}%` }} aria-hidden="true" /></span>{row.best.score}/{row.best.total}</td>
              <td>{row.attempts}</td>
              <td>{new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(row.lastAttemptAt))}</td>
            </tr>)}</tbody>
          </table></div>)
        : !questions ? <Loading>Loading the quiz…</Loading>
          : <div className="quiz-editor">
            <p className="quiz-editor-intro">Members answer these after reading the lesson. Choose the correct answer with the tick. Leave every question empty and save to remove the quiz.</p>
            {questions.map((question, index) => <fieldset key={index} className="quiz-editor-question">
              <legend>Question {index + 1}</legend>
              <div className="quiz-editor-tools">
                <button type="button" aria-label={`Move question ${index + 1} up`} disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={15} /></button>
                <button type="button" aria-label={`Move question ${index + 1} down`} disabled={index === questions.length - 1} onClick={() => move(index, 1)}><ArrowDown size={15} /></button>
                <button type="button" aria-label={`Delete question ${index + 1}`} className="danger" onClick={() => { setDirty(true); setQuestions((current) => current && current.length > 1 ? current.filter((_, position) => position !== index) : [blank()]) }}><Trash2 size={15} /></button>
              </div>
              <label className="quiz-editor-prompt">Question<input value={question.prompt} maxLength={500} onChange={(event) => update(index, (item) => ({ ...item, prompt: event.target.value }))} placeholder="e.g. Who did God call to build the ark?" /></label>
              <div className="quiz-editor-options" role="radiogroup" aria-label={`Answers for question ${index + 1}`}>
                {question.options.map((option, optionIndex) => <div key={optionIndex} className={`quiz-editor-option${question.correctIndex === optionIndex ? ' is-correct' : ''}`}>
                  <label className="quiz-editor-correct" title="Mark as the correct answer">
                    <input type="radio" name={`correct-${index}`} checked={question.correctIndex === optionIndex} onChange={() => update(index, (item) => ({ ...item, correctIndex: optionIndex }))} />
                    <Check size={15} aria-hidden="true" />
                    <span className="sr-only">Correct answer</span>
                  </label>
                  <input aria-label={`Answer ${String.fromCharCode(65 + optionIndex)}`} value={option} maxLength={200} placeholder={`Answer ${String.fromCharCode(65 + optionIndex)}`} onChange={(event) => update(index, (item) => ({ ...item, options: item.options.map((value, position) => position === optionIndex ? event.target.value : value) }))} />
                  {question.options.length > 2 && <button type="button" aria-label={`Remove answer ${String.fromCharCode(65 + optionIndex)}`} onClick={() => update(index, (item) => ({ ...item, options: item.options.filter((_, position) => position !== optionIndex), correctIndex: item.correctIndex === optionIndex ? 0 : item.correctIndex > optionIndex ? item.correctIndex - 1 : item.correctIndex }))}><X size={15} /></button>}
                </div>)}
                {question.options.length < MAX_OPTIONS && <button className="quiz-editor-add-option" type="button" onClick={() => update(index, (item) => ({ ...item, options: [...item.options, ''] }))}><Plus size={14} aria-hidden="true" />Add an answer</button>}
              </div>
              <label>Explanation <span className="dept-optional">Optional, shown after answering</span><input value={question.explanation ?? ''} maxLength={500} onChange={(event) => update(index, (item) => ({ ...item, explanation: event.target.value }))} placeholder="e.g. Genesis 6:14 — God told Noah to make an ark." /></label>
            </fieldset>)}
            {questions.length < MAX_QUESTIONS && <button className="quiz-editor-add" type="button" onClick={() => { setDirty(true); setQuestions((current) => [...(current ?? []), blank()]) }}><Plus size={16} aria-hidden="true" />Add a question</button>}
          </div>}
  </Modal>
}
