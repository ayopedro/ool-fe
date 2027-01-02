import {
  type TriviaQuestion,
  type TriviaQuestionInput,
  saveTriviaQuestion,
  LETTERS,
  type TriviaDifficulty,
  DIFFICULTY_LABELS,
} from '../../../common/trivia/api/trivia';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { errorMessage } from '../../../common/lib/errors';
import { Modal } from '../../../common/components/Modal';

export function QuestionEditor({
  question,
  onClose,
  onSaved,
}: {
  question: TriviaQuestion | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<TriviaQuestionInput>(() =>
    question
      ? {
          question: question.question,
          options: [...question.options],
          answerIndex: question.answerIndex,
          reference: question.reference,
          difficulty: question.difficulty,
          active: question.active,
        }
      : {
          question: '',
          options: ['', '', '', ''],
          answerIndex: 0,
          reference: '',
          difficulty: 'MEDIUM',
          active: true,
        },
  );
  const [busy, setBusy] = useState(false);
  const locked = Boolean(question?.answers);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!form.question.trim() || form.options.some((option) => !option.trim())) {
      toast.error('Write the question and all four options.');
      return;
    }
    setBusy(true);
    try {
      await saveTriviaQuestion(
        {
          ...form,
          question: form.question.trim(),
          options: form.options.map((option) => option.trim()),
          reference: form.reference?.trim() || null,
        },
        question?.id,
      );
      toast.success(question ? 'Question saved.' : 'Question added.');
      onSaved();
    } catch (failure) {
      toast.error(errorMessage(failure, 'The question could not be saved.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      size="large"
      title={question ? 'Edit question' : 'Add a question'}
      description={
        locked
          ? 'People have answered this question, so the right option is fixed. You can still fix the wording or retire it.'
          : 'Write a question with one right answer and three believable wrong ones.'
      }
      onClose={onClose}
    >
      <form
        className="trivia-editor"
        onSubmit={(event) => {
          void save(event);
        }}
      >
        <label>
          Question
          <textarea
            placeholder="e.g. Who built the ark?"
            rows={2}
            maxLength={300}
            required
            value={form.question}
            onChange={(event) => setForm({ ...form, question: event.target.value })}
          />
        </label>
        <fieldset>
          <legend>
            Options <small>Choose the right one</small>
          </legend>
          {form.options.map((option, index) => (
            <div key={index} className="trivia-editor-option">
              <input
                type="radio"
                name="trivia-answer"
                aria-label={`Option ${LETTERS[index]} is right`}
                checked={form.answerIndex === index}
                disabled={locked}
                onChange={() => setForm({ ...form, answerIndex: index })}
              />
              <span aria-hidden="true">{LETTERS[index]}</span>
              <input
                placeholder={`Option ${LETTERS[index]}`}
                aria-label={`Option ${LETTERS[index]}`}
                maxLength={120}
                required
                value={option}
                onChange={(event) =>
                  setForm({
                    ...form,
                    options: form.options.map((item, i) =>
                      i === index ? event.target.value : item,
                    ),
                  })
                }
              />
            </div>
          ))}
        </fieldset>
        <div className="trivia-editor-row">
          <label>
            Reference <small>Optional</small>
            <input
              maxLength={80}
              placeholder="e.g. Genesis 6:14"
              value={form.reference ?? ''}
              onChange={(event) => setForm({ ...form, reference: event.target.value })}
            />
          </label>
          <label>
            Difficulty
            <select
              value={form.difficulty}
              onChange={(event) =>
                setForm({ ...form, difficulty: event.target.value as TriviaDifficulty })
              }
            >
              {(Object.keys(DIFFICULTY_LABELS) as TriviaDifficulty[]).map((level) => (
                <option key={level} value={level}>
                  {DIFFICULTY_LABELS[level]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="trivia-editor-check">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(event) => setForm({ ...form, active: event.target.checked })}
          />{' '}
          In use <small>Untick to retire it so it&rsquo;s never asked again</small>
        </label>
        <div className="cms-actions">
          <button className="admin-outline-button" type="button" disabled={busy} onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-small" type="submit" disabled={busy}>
            {busy ? 'Saving…' : question ? 'Save question' : 'Add question'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
