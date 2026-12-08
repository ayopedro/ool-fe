import { useEffect, useState } from 'react';
import { Loading } from '../components/Loading';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { hasAdminScope } from '../auth/permissions';
import type { ManualKind } from '../fellowships/api';
import { loadManual } from '../content/manuals';
import type { ManualEntry } from '../content/manuals';
import { LessonQuiz } from '../components/LessonQuiz';
import { QuizEditorModal } from '../components/QuizEditorModal';
import { RichArticle } from '../components/RichArticle';
import { useQuizSummary } from '../sunday-school/useQuizSummary';
import type { QuizSummary } from '../sunday-school/quizApi';
import './Fellowships.css';

const manuals = {
  fellowship: {
    title: 'House fellowship manual',
    description:
      'Lessons shared by all house fellowships, grouped by the September-August ministry year.',
    adminDescription: 'Manage the shared lessons for every house fellowship.',
    publicPath: '/fellowship-manual',
    backPath: '/fellowships',
    backLabel: 'House fellowships',
    scope: 'manuals:manage',
  },
  'sunday-school': {
    title: 'Sunday school manual',
    description: 'Sunday school lessons grouped by the September-August ministry year.',
    adminDescription: 'Manage the shared Sunday school lessons.',
    publicPath: '/sunday-school/manual',
    backPath: '/resources',
    backLabel: 'Resources',
    scope: 'manuals:manage',
  },
} as const;

function ministryYear(startYear: number) {
  return `${startYear}/${startYear + 1}`;
}

function groupByYear(lessons: ManualEntry[]) {
  const years = [...new Set(lessons.map((lesson) => lesson.startYear))].sort((a, b) => b - a);
  return years.map((year) => ({
    year,
    lessons: lessons.filter((lesson) => lesson.startYear === year),
  }));
}

function useManualLessons(kind: ManualKind) {
  const [lessons, setLessons] = useState<ManualEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    loadManual(kind)
      .then((items) => {
        if (active) setLessons(items);
      })
      .catch((failure: unknown) => {
        if (active)
          setError(failure instanceof Error ? failure.message : 'The manual could not be loaded.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [attempt, kind]);

  return {
    lessons,
    loading,
    error,
    retry: () => setAttempt((value) => value + 1),
  };
}

function ManualLoadError({ error, retry }: { error: string; retry: () => void }) {
  return (
    <div className="fellowship-message fellowship-message-error" role="alert">
      <p>{error}</p>
      <button className="btn btn-small" type="button" onClick={retry}>
        Try again
      </button>
    </div>
  );
}

function QuizBadge({ summary }: { summary: QuizSummary }) {
  return (
    <span className={`manual-quiz-badge${summary.myBest ? ' is-done' : ''}`}>
      {summary.myBest
        ? `Quiz · best ${summary.myBest.score}/${summary.myBest.total}`
        : `Quiz · ${summary.questionCount} ${summary.questionCount === 1 ? 'question' : 'questions'}`}
    </span>
  );
}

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
        <p className="manual-empty">No lessons have been added to the manual yet.</p>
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
          {lesson.body ? (
            <RichArticle value={lesson.body} />
          ) : (
            <div className="manual-content">{lesson.content}</div>
          )}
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

export function AdminFellowshipManual({ kind = 'fellowship' }: { kind?: ManualKind }) {
  const { user, loading: authLoading, error: authError } = useAuth();
  const { lessons, loading, error, retry } = useManualLessons(kind);
  const manual = manuals[kind];
  const [quizLesson, setQuizLesson] = useState<ManualEntry | null>(null);
  const [quizVersion, setQuizVersion] = useState(0);
  const quizzes = useQuizSummary(kind === 'sunday-school', quizVersion);
  const canManage = hasAdminScope(user, manual.scope);
  const waiting = lessons.filter((lesson) => lesson.source === 'oasis-connect').length;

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
          {waiting > 0 && (
            <p className="manual-feedback manual-waiting" role="status">
              {waiting} {waiting === 1 ? 'lesson is' : 'lessons are'} still in Oasis Connect and not
              yet in the content editor. They keep showing until they&apos;re copied across.
            </p>
          )}
          {loading && <Loading className="manual-feedback">Loading lessons…</Loading>}
          {error && <ManualLoadError error={error} retry={retry} />}
          {!loading && !error && lessons.length === 0 && (
            <p className="manual-feedback">No lessons yet.</p>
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
                        <p>
                          Order {lesson.position}
                          {lesson.source === 'oasis-connect'
                            ? ' · not in the content editor yet'
                            : ''}
                        </p>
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
                        {lesson.source === 'editor' && (
                          <a
                            className="btn btn-ghost btn-small"
                            href={`/studio/intent/edit/id=${encodeURIComponent(lesson.id)};type=manualLesson`}
                          >
                            Edit
                          </a>
                        )}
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
