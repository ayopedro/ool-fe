import { CheckCircle2, XCircle } from 'lucide-react';
import type { GradedQuiz } from '../../../common/sunday-school/quizApi';

type Outcome = GradedQuiz['results'][number];

export function LessonQuizQuestion({
  question,
  index,
  outcome,
  locked,
  answer,
  onChoose,
}: {
  question: { id: string; prompt: string; options: string[] };
  index: number;
  outcome: Outcome | undefined;
  locked: boolean;
  answer: number | undefined;
  onChoose: (option: number) => void;
}) {
  return (
    <fieldset
      className={`lesson-quiz-question${outcome ? (outcome.correct ? ' is-correct' : ' is-wrong') : ''}`}
      disabled={locked}
    >
      <legend>
        <span>Question {index + 1}</span>
        {question.prompt}
      </legend>
      <div className="lesson-quiz-options">
        {question.options.map((option, optionIndex) => {
          const state = outcome
            ? optionIndex === outcome.correctIndex
              ? 'correct'
              : optionIndex === outcome.chosen
                ? 'wrong'
                : ''
            : '';
          return (
            <label key={optionIndex} className={`lesson-quiz-option${state ? ` is-${state}` : ''}`}>
              <input
                type="radio"
                name={question.id}
                checked={answer === optionIndex}
                onChange={() => onChoose(optionIndex)}
              />
              <span className="lesson-quiz-letter" aria-hidden="true">
                {String.fromCharCode(65 + optionIndex)}
              </span>
              <span>{option}</span>
              {state === 'correct' && <CheckCircle2 size={18} aria-label="Correct answer" />}
              {state === 'wrong' && <XCircle size={18} aria-label="Your answer" />}
            </label>
          );
        })}
      </div>
      {outcome && (
        <p className="lesson-quiz-feedback">
          <strong>{outcome.correct ? 'Correct.' : 'Not quite.'}</strong>
          {outcome.explanation ? ` ${outcome.explanation}` : ''}
        </p>
      )}
    </fieldset>
  );
}
