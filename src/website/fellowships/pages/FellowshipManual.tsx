import { Loading } from '../../../common/components/Loading';
import { Link } from 'react-router-dom';
import type { ManualKind } from '../../../common/fellowships/api/types';
import { useQuizSummary } from '../../../common/sunday-school/useQuizSummary';
import '../../../common/fellowships/pages/Fellowships.css';
import { manuals, ministryYear, groupByYear } from '../../../common/fellowships/manuals';
import { useManualLessons } from '../../../common/fellowships/queries';
import { ManualLoadError } from '../../../common/fellowships/components/ManualLoadError';
import { QuizBadge } from '../components/QuizBadge';
import { EmptyState } from '../../../common/components/StateMessage';

export function FellowshipManual({ kind = 'fellowship' }: { kind?: ManualKind }) {
  const { lessons, loading, error, retry } = useManualLessons(kind);
  const manual = manuals[kind];
  const quizzes = useQuizSummary(kind === 'sunday-school');
  return (
    <div className="fellowships manual-page page-top">
      <Link className="fellowship-back" to={manual.backPath}>
        ← {manual.backLabel}
      </Link>
      <header className="manual-header">
        <h1>{manual.title}</h1>
        <p>{manual.description}</p>
      </header>
      {loading && <Loading>Loading the manual…</Loading>}
      {error && <ManualLoadError error={error} retry={retry} />}
      {!loading && !error && lessons.length === 0 && (
        <EmptyState size="inline">No lessons have been added to the manual yet.</EmptyState>
      )}
      {!loading &&
        !error &&
        lessons.length > 0 &&
        groupByYear(lessons).map((group) => (
          <section className="manual-year" key={group.year}>
            <h2>{ministryYear(group.year)}</h2>
            <p>
              September {group.year} – August {group.year + 1}
            </p>
            <div className="manual-lessons">
              {group.lessons.map((lesson) => (
                <article className="manual-lesson-row" key={lesson.id}>
                  <h3>
                    <Link to={`${manual.publicPath}/${encodeURIComponent(lesson.id)}`}>
                      {lesson.title}
                    </Link>
                  </h3>
                  {quizzes.get(lesson.id) && <QuizBadge summary={quizzes.get(lesson.id)!} />}
                  <Link
                    className="link"
                    to={`${manual.publicPath}/${encodeURIComponent(lesson.id)}`}
                  >
                    Read lesson →
                  </Link>
                </article>
              ))}
            </div>
          </section>
        ))}
    </div>
  );
}
