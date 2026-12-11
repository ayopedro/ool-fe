import { DIFFICULTY_LABELS, LETTERS } from '../../../common/trivia/api/trivia';
import type { TriviaQuestion } from '../../../common/trivia/api/trivia';

export function TriviaBankItem({ item, onEdit }: { item: TriviaQuestion; onEdit: () => void }) {
  return (
    <li className={item.active ? undefined : 'is-retired'}>
      <div>
        <p className="trivia-meta">
          <span className={`trivia-level is-${item.difficulty.toLowerCase()}`}>
            {DIFFICULTY_LABELS[item.difficulty]}
          </span>
          {item.reference}
          {!item.active && <span className="admin-status">Retired</span>}
          {item.timesAsked ? (
            <span>
              Asked {item.timesAsked === 1 ? 'once' : `${item.timesAsked} times`} · {item.answers}{' '}
              {item.answers === 1 ? 'answer' : 'answers'}
            </span>
          ) : null}
        </p>
        <p className="trivia-bank-question">{item.question}</p>
        <p className="trivia-bank-options">
          {item.options.map((option, index) => (
            <span key={index} className={index === item.answerIndex ? 'is-answer' : undefined}>
              {LETTERS[index]}. {option}
            </span>
          ))}
        </p>
      </div>
      <button className="admin-outline-button" type="button" onClick={onEdit}>
        Edit
      </button>
    </li>
  );
}
