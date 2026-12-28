import { Loading } from '../../../common/components/Loading';
import type { getQuizResults } from '../../../common/sunday-school/quizApi';
import { EmptyState } from '../../../common/components/StateMessage';

type Row = Awaited<ReturnType<typeof getQuizResults>>[number];

export function QuizResults({ rows, error }: { rows: Row[] | null; error: string | null }) {
  return error ? (
    <p role="alert">{error}</p>
  ) : !rows ? (
    <Loading>Loading results…</Loading>
  ) : rows.length === 0 ? (
    <EmptyState size="inline">No one has taken this quiz yet.</EmptyState>
  ) : (
    <div className="quiz-results-wrap">
      <table className="quiz-results">
        <thead>
          <tr>
            <th scope="col">Member</th>
            <th scope="col">Best score</th>
            <th scope="col">Attempts</th>
            <th scope="col">Last taken</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name + row.lastAttemptAt}>
              <th scope="row">{row.name}</th>
              <td>
                <span className="quiz-results-score">
                  <span
                    style={{ width: `${(row.best.score / row.best.total) * 100}%` }}
                    aria-hidden="true"
                  />
                </span>
                {row.best.score}/{row.best.total}
              </td>
              <td>{row.attempts}</td>
              <td>
                {new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(
                  new Date(row.lastAttemptAt),
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
