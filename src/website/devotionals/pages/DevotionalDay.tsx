import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ApiError } from '../../../common/auth/api/auth';
import { Loading } from '../../../common/components/Loading';
import { EmptyState, ErrorState } from '../../../common/components/StateMessage';
import { audienceFrom, devotionalPath } from '../../../common/devotionals/api/devotionals';
import { useDevotional } from '../../../common/devotionals/queries';
import { errorMessage } from '../../../common/lib/errors';
import { DevotionalArticle } from '../components/DevotionalArticle';

/** An earlier day's Open Heavens devotional. */
export function DevotionalDay() {
  const { date = '' } = useParams();
  const [params] = useSearchParams();
  const audience = audienceFrom(params);
  const { data, error, isPending, refetch } = useDevotional(date, audience);
  const missing = error instanceof ApiError && error.status === 404;
  const backLink = (
    <Link className="link" to={devotionalPath(undefined, audience)}>
      Back to today’s devotional
    </Link>
  );
  if (data?.devotional)
    return <DevotionalArticle devotional={data.devotional} today={data.date} backLink={backLink} />;
  return (
    <div className="section page-top devotional-page">
      {backLink}
      {isPending ? (
        <Loading>Loading the devotional…</Loading>
      ) : missing ? (
        <EmptyState title="There is no devotional for that day">
          Devotionals appear here on their day.
        </EmptyState>
      ) : (
        <ErrorState
          title="The devotional could not be loaded"
          onRetry={() => {
            void refetch();
          }}
        >
          {errorMessage(error, 'Please try again.')}
        </ErrorState>
      )}
    </div>
  );
}
