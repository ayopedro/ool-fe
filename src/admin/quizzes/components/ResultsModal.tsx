import { type QuizResults } from '../../../common/quizzes/api/quizzes';
import { Modal } from '../../../common/components/Modal';
import { Download } from 'lucide-react';
import { Loading } from '../../../common/components/Loading';
import { useQuizResults } from '../../../common/quizzes/queries';
import { EmptyState } from '../../../common/components/StateMessage';

function csv(results: QuizResults) {
  const cell = (value: string | number | null) => {
    const text = value === null ? '' : String(value);
    // Quote everything and neutralise spreadsheet formulas.
    return `"${(/^[=+\-@]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`;
  };
  const rows = [
    ['Name', 'Email', 'Member or guest', 'Score', 'Out of', 'Started', 'Handed in', 'Seconds'],
    ...results.entries.map((entry) => [
      entry.name,
      entry.email,
      entry.kind,
      entry.score,
      entry.total,
      entry.startedAt,
      entry.submittedAt,
      entry.seconds,
    ]),
  ];
  return rows.map((row) => row.map(cell).join(',')).join('\n');
}

export function ResultsModal({ id, onClose }: { id: string; onClose: () => void }) {
  const { data: results = null, refetch } = useQuizResults(id, onClose);

  function download() {
    if (!results) return;
    const url = URL.createObjectURL(new Blob([csv(results)], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${results.quiz.title.replace(/[^\w -]+/g, '').trim() || 'quiz'} results.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const done = results?.entries.filter((entry) => entry.submittedAt) ?? [];
  const average = done.length
    ? done.reduce((sum, entry) => sum + (entry.score ?? 0), 0) / done.length
    : null;
  return (
    <Modal
      open
      size="large"
      title={results ? `Results: ${results.quiz.title}` : 'Results'}
      onClose={onClose}
      footer={
        <>
          <button
            className="btn btn-ghost btn-small"
            type="button"
            onClick={() => {
              void refetch();
            }}
          >
            Refresh
          </button>
          <button
            className="btn btn-small"
            type="button"
            disabled={!results?.entries.length}
            onClick={download}
          >
            <Download size={16} aria-hidden="true" />
            Download CSV
          </button>
        </>
      }
    >
      {!results ? (
        <Loading>Loading results…</Loading>
      ) : (
        <>
          <p className="quiz-admin-meta">
            {done.length} handed in
            {results.entries.length > done.length
              ? ` · ${results.entries.length - done.length} still going`
              : ''}
            {average !== null
              ? ` · average ${average.toFixed(1)}/${results.quiz.questionCount}`
              : ''}
          </p>
          {results.entries.length === 0 ? (
            <EmptyState size="inline">No one has started this quiz yet.</EmptyState>
          ) : (
            <>
              <div className="admin-table-scroll" role="region" aria-label="Scores" tabIndex={0}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th scope="col">Name</th>
                      <th scope="col">Score</th>
                      <th scope="col">Time taken</th>
                      <th scope="col">Email</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.entries.map((entry) => (
                      <tr key={entry.id}>
                        <th scope="row">
                          {entry.name}
                          {entry.kind === 'guest' && (
                            <span className="quiz-guest-badge">Guest</span>
                          )}
                        </th>
                        <td>
                          {entry.submittedAt ? `${entry.score}/${entry.total}` : 'Still going'}
                        </td>
                        <td>
                          {entry.seconds === null
                            ? '–'
                            : `${Math.floor(entry.seconds / 60)}m ${String(entry.seconds % 60).padStart(2, '0')}s`}
                        </td>
                        <td>{entry.email ?? '–'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {done.length > 0 && (
                <>
                  <div className="quiz-results-head">
                    <h3>How each question went</h3>
                  </div>
                  <ol className="quiz-stats">
                    {results.questions.map((question) => {
                      const percent = question.answered
                        ? Math.round((question.correct / question.answered) * 100)
                        : 0;
                      return (
                        <li key={question.number}>
                          <span>
                            <strong>{question.number}.</strong> {question.prompt}{' '}
                            <small className="quiz-admin-meta">Answer: {question.answer}</small>
                          </span>
                          <span>
                            <span className="quiz-stats-bar" aria-hidden="true">
                              <span style={{ width: `${percent}%` }} />
                            </span>
                            <small>{percent}% right</small>
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                </>
              )}
            </>
          )}
        </>
      )}
    </Modal>
  );
}
