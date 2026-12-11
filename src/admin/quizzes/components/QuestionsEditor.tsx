import { ArrowDown, ArrowUp, Check, Plus, Trash2, X } from 'lucide-react';
import { blankQuestion } from '../../../common/sunday-school/quizApi';
import type { EditableQuestion } from '../../../common/sunday-school/quizApi';
import './QuizEditorModal.css';

const MAX_OPTIONS = 6;

/**
 * Edits a list of multiple-choice questions: wording, answers (2 to 6), the right one and an
 * explanation. With `locked`, only the wording can change (the quiz has been taken).
 */
export function QuestionsEditor({
  questions,
  onChange,
  max,
  intro,
  locked = false,
}: {
  questions: EditableQuestion[];
  onChange: (questions: EditableQuestion[]) => void;
  max: number;
  intro?: string;
  locked?: boolean;
}) {
  function update(index: number, change: (question: EditableQuestion) => EditableQuestion) {
    onChange(
      questions.map((question, position) => (position === index ? change(question) : question)),
    );
  }

  function move(index: number, by: number) {
    const next = [...questions];
    const [item] = next.splice(index, 1);
    next.splice(index + by, 0, item);
    onChange(next);
  }

  return (
    <div className="quiz-editor">
      {intro && <p className="quiz-editor-intro">{intro}</p>}
      {questions.map((question, index) => (
        <fieldset key={index} className="quiz-editor-question">
          <legend>Question {index + 1}</legend>
          {!locked && (
            <div className="quiz-editor-tools">
              <button
                type="button"
                aria-label={`Move question ${index + 1} up`}
                disabled={index === 0}
                onClick={() => move(index, -1)}
              >
                <ArrowUp size={15} />
              </button>
              <button
                type="button"
                aria-label={`Move question ${index + 1} down`}
                disabled={index === questions.length - 1}
                onClick={() => move(index, 1)}
              >
                <ArrowDown size={15} />
              </button>
              <button
                type="button"
                aria-label={`Delete question ${index + 1}`}
                className="danger"
                onClick={() =>
                  onChange(
                    questions.length > 1
                      ? questions.filter((_, position) => position !== index)
                      : [blankQuestion()],
                  )
                }
              >
                <Trash2 size={15} />
              </button>
            </div>
          )}
          <label className="quiz-editor-prompt">
            Question
            <input
              value={question.prompt}
              maxLength={500}
              onChange={(event) =>
                update(index, (item) => ({
                  ...item,
                  prompt: event.target.value,
                }))
              }
              placeholder="e.g. Who did God call to build the ark?"
            />
          </label>
          <div
            className="quiz-editor-options"
            role="radiogroup"
            aria-label={`Answers for question ${index + 1}`}
          >
            {question.options.map((option, optionIndex) => (
              <div
                key={optionIndex}
                className={`quiz-editor-option${question.correctIndex === optionIndex ? ' is-correct' : ''}`}
              >
                <label className="quiz-editor-correct" title="Mark as the correct answer">
                  <input
                    type="radio"
                    name={`correct-${index}`}
                    checked={question.correctIndex === optionIndex}
                    disabled={locked}
                    onChange={() =>
                      update(index, (item) => ({
                        ...item,
                        correctIndex: optionIndex,
                      }))
                    }
                  />
                  <Check size={15} aria-hidden="true" />
                  <span className="sr-only">Correct answer</span>
                </label>
                <input
                  aria-label={`Answer ${String.fromCharCode(65 + optionIndex)}`}
                  value={option}
                  maxLength={200}
                  placeholder={`Answer ${String.fromCharCode(65 + optionIndex)}`}
                  onChange={(event) =>
                    update(index, (item) => ({
                      ...item,
                      options: item.options.map((value, position) =>
                        position === optionIndex ? event.target.value : value,
                      ),
                    }))
                  }
                />
                {!locked && question.options.length > 2 && (
                  <button
                    type="button"
                    aria-label={`Remove answer ${String.fromCharCode(65 + optionIndex)}`}
                    onClick={() =>
                      update(index, (item) => ({
                        ...item,
                        options: item.options.filter((_, position) => position !== optionIndex),
                        correctIndex:
                          item.correctIndex === optionIndex
                            ? 0
                            : item.correctIndex > optionIndex
                              ? item.correctIndex - 1
                              : item.correctIndex,
                      }))
                    }
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
            ))}
            {!locked && question.options.length < MAX_OPTIONS && (
              <button
                className="quiz-editor-add-option"
                type="button"
                onClick={() =>
                  update(index, (item) => ({
                    ...item,
                    options: [...item.options, ''],
                  }))
                }
              >
                <Plus size={14} aria-hidden="true" />
                Add an answer
              </button>
            )}
          </div>
          <label>
            Explanation <span className="dept-optional">Optional, shown after answering</span>
            <input
              value={question.explanation ?? ''}
              maxLength={500}
              onChange={(event) =>
                update(index, (item) => ({
                  ...item,
                  explanation: event.target.value,
                }))
              }
              placeholder="e.g. Genesis 6:14 — God told Noah to make an ark."
            />
          </label>
        </fieldset>
      ))}
      {!locked && questions.length < max && (
        <button
          className="quiz-editor-add"
          type="button"
          onClick={() => onChange([...questions, blankQuestion()])}
        >
          <Plus size={16} aria-hidden="true" />
          Add a question
        </button>
      )}
    </div>
  );
}
