import type { ManualKind } from '../../../common/fellowships/api/types';
import { useAuth } from '../../../common/auth/useAuth';
import { useManualLessons } from '../../../common/fellowships/queries';
import { manuals, groupByYear, ministryYear } from '../../../common/fellowships/manuals';
import { useState } from 'react';
import type { ManualEntry } from '../../../common/content/manuals';
import { useQuizSummary } from '../../../common/sunday-school/useQuizSummary';
import { hasAdminScope } from '../../../common/auth/permissions';
import { QuizEditorModal } from '../../quizzes/components/QuizEditorModal';
import { Link } from 'react-router-dom';
import { Loading } from '../../../common/components/Loading';
import { ManualLoadError } from '../../../common/fellowships/components/ManualLoadError';
import { EmptyState } from '../../../common/components/StateMessage';

export function AdminFellowshipManual({ kind = 'fellowship' }: { kind?: ManualKind }) {
  const { user, loading: authLoading, error: authError } = useAuth();
  const { lessons, loading, error, retry } = useManualLessons(kind);
  const manual = manuals[kind];
  const [quizLesson, setQuizLesson] = useState<ManualEntry | null>(null);
  const [quizVersion, setQuizVersion] = useState(0);
  const quizzes = useQuizSummary(kind === 'sunday-school', quizVersion);
  const canManage = hasAdminScope(user, manual.scope);

  return (
    <div className="manual-admin">
      {quizLesson && (
        <QuizEditorModal
          lessonId={quizLesson.id}
          lessonTitle={quizLesson.title}
          onClose={() => setQuizLesson(null)}
          onSaved={() => setQuizVersion((n) => n + 1)}
        />
      )}
      <div className="manual-admin-heading">
        <div>
          <h1>{manual.title}</h1>
          <p>
            {kind === 'sunday-school'
              ? 'Lessons are written in the content editor. Add a quiz to any lesson here.'
              : 'Lessons are written in the content editor.'}
          </p>
        </div>
        <Link className="link" to={manual.publicPath}>
          View the manual
        </Link>
      </div>
      {authLoading && <Loading>Checking your access…</Loading>}
      {authError && (
        <p className="fellowship-error" role="alert">
          {authError}
        </p>
      )}
      {!authLoading && !authError && user && !canManage && (
        <p className="manual-access">
          An administrator account with the {manual.scope} permission is required here.
        </p>
      )}
      {canManage && (
        <>
          <p className="manual-editor-note">
            <a className="btn btn-small" href="/studio/intent/create/type=manualLesson">
              Write a lesson in the content editor
            </a>
            <span>
              Choose “{manual.title}” as the manual, and set the ministry year and order there.
            </span>
          </p>
          {loading && <Loading className="manual-feedback">Loading lessons…</Loading>}
          {error && <ManualLoadError error={error} retry={retry} />}
          {!loading && !error && lessons.length === 0 && (
            <EmptyState size="inline">No lessons yet.</EmptyState>
          )}
          {!loading &&
            !error &&
            lessons.length > 0 &&
            groupByYear(lessons).map((group) => (
              <section className="manual-year" key={group.year}>
                <h2>{ministryYear(group.year)}</h2>
                <p>
                  September {group.year} - August {group.year + 1}
                </p>
                <div className="manual-lessons">
                  {group.lessons.map((lesson) => (
                    <article className="manual-lesson-row" key={lesson.id}>
                      <div>
                        <h3>{lesson.title}</h3>
                        <p>Order {lesson.position}</p>
                      </div>
                      <div className="manual-admin-actions">
                        <Link
                          className="link"
                          to={`${manual.publicPath}/${encodeURIComponent(lesson.id)}`}
                        >
                          View
                        </Link>
                        {kind === 'sunday-school' && (
                          <button
                            className="btn btn-ghost btn-small"
                            type="button"
                            onClick={() => setQuizLesson(lesson)}
                          >
                            {quizzes.get(lesson.id)
                              ? `Quiz · ${quizzes.get(lesson.id)!.questionCount}`
                              : 'Add quiz'}
                          </button>
                        )}
                        <a
                          className="btn btn-ghost btn-small"
                          href={`/studio/intent/edit/id=${encodeURIComponent(lesson.id)};type=manualLesson`}
                        >
                          Edit
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
        </>
      )}
    </div>
  );
}
