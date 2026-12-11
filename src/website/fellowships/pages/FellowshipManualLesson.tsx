import type { ManualKind } from '../../../common/fellowships/api/types';
import { useParams, Link } from 'react-router-dom';
import { useManualLessons } from '../../../common/fellowships/queries';
import { manuals, ministryYear } from '../../../common/fellowships/manuals';
import { useQuizSummary } from '../../../common/sunday-school/useQuizSummary';
import { Loading } from '../../../common/components/Loading';
import { ManualLoadError } from '../../../common/fellowships/components/ManualLoadError';
import { RichArticle } from '../../../common/site/components/RichArticle';
import { LessonQuiz } from '../../quizzes/components/LessonQuiz';

export function FellowshipManualLesson({ kind = 'fellowship' }: { kind?: ManualKind }) {
  const { lessonId } = useParams();
  const { lessons, loading, error, retry } = useManualLessons(kind);
  const manual = manuals[kind];
  const lesson = lessons.find((item) => item.id === lessonId);
  const yearLessons = lessons.filter((item) => item.startYear === lesson?.startYear);
  const index = yearLessons.findIndex((item) => item.id === lessonId);
  const next = index >= 0 ? yearLessons[index + 1] : undefined;
  const quizzes = useQuizSummary(kind === 'sunday-school');
  const quiz = lesson ? quizzes.get(lesson.id) : undefined;
  return (
    <article className="fellowships manual-page manual-reading page-top">
      <Link className="fellowship-back" to={manual.publicPath}>
        ← All manual lessons
      </Link>
      {loading && <Loading>Loading the lesson…</Loading>}
      {error && <ManualLoadError error={error} retry={retry} />}
      {!loading && !error && !lesson && <p>This lesson could not be found.</p>}
      {!loading && !error && lesson && (
        <>
          <h1>{lesson.title}</h1>
          <p className="manual-reading-year">
            {ministryYear(lesson.startYear)} · September {lesson.startYear} - August{' '}
            {lesson.startYear + 1}
          </p>
          {lesson.body && <RichArticle value={lesson.body} />}
          {quiz && <LessonQuiz lessonId={lesson.id} summary={quiz} />}
          {next && (
            <div className="manual-next">
              <p>Continue learning</p>
              <Link className="link" to={`${manual.publicPath}/${encodeURIComponent(next.id)}`}>
                {next.title} →
              </Link>
            </div>
          )}
        </>
      )}
    </article>
  );
}
