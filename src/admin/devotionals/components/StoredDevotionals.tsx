import { useState } from 'react';
import { Loading } from '../../../common/components/Loading';
import { EmptyState, ErrorState } from '../../../common/components/StateMessage';
import { useConfirmation } from '../../../common/components/useConfirmation';
import { formatEventDate } from '../../../common/content/events';
import { audienceLabels } from '../../../common/devotionals/api/devotionals';
import type { DevotionalYear } from '../../../common/devotionals/api/types';
import { useRemoveDevotionalYear } from '../../../common/devotionals/mutations';
import { useDevotionalYears } from '../../../common/devotionals/queries';
import { errorMessage } from '../../../common/lib/errors';

const describe = (item: DevotionalYear) =>
  `${item.year} devotionals for ${audienceLabels[item.audience].toLowerCase()}`;

/** The years stored, each with a way to take it off the website. */
export function StoredDevotionals() {
  const confirm = useConfirmation();
  const { data: years, error, reload } = useDevotionalYears();
  const { mutateAsync, isPending } = useRemoveDevotionalYear();
  const [failure, setFailure] = useState<string | null>(null);

  async function remove(item: DevotionalYear) {
    if (
      !(await confirm({
        message: `Remove the ${describe(item)} (${item.count} ${item.count === 1 ? 'day' : 'days'})? They will be deleted and come off the website. To bring them back you would import the file again.`,
        confirmLabel: 'Remove devotionals',
      }))
    )
      return;
    setFailure(null);
    try {
      await mutateAsync({ year: item.year, audience: item.audience });
    } catch (reason) {
      setFailure(errorMessage(reason, 'The devotionals could not be removed.'));
    }
  }

  return (
    <section className="devotionals-stored" aria-labelledby="devotionals-stored-title">
      <h2 id="devotionals-stored-title">Stored devotionals</h2>
      {failure && (
        <p className="error" role="alert">
          {failure}
        </p>
      )}
      {error ? (
        <ErrorState size="inline" onRetry={reload}>
          {error}
        </ErrorState>
      ) : !years ? (
        <Loading>Loading stored devotionals…</Loading>
      ) : years.length === 0 ? (
        <EmptyState size="inline">
          None yet. Until there is one for today, the website links to the official app.
        </EmptyState>
      ) : (
        <ul>
          {years.map((item) => (
            <li key={`${item.year}-${item.audience}`}>
              <div>
                <h3>
                  {item.year}, {audienceLabels[item.audience].toLowerCase()}
                </h3>
                <p>
                  {item.count} {item.count === 1 ? 'day' : 'days'},{' '}
                  {formatEventDate(item.firstDate)} to {formatEventDate(item.lastDate)}
                </p>
              </div>
              <button
                className="btn btn-small btn-ghost"
                type="button"
                disabled={isPending}
                aria-label={`Remove ${describe(item)}`}
                onClick={() => {
                  void remove(item);
                }}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
