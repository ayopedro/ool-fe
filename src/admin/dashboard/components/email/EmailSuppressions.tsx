import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Loading } from '../../../../common/components/Loading';
import { useLoad } from '../../../../common/hooks/useLoad';
import { errorMessage } from '../../../../common/lib/errors';
import { listSuppressions, suppressionReason, unblockAddress } from '../../emailSuppressions';
import { ErrorState } from '../../../../common/components/StateMessage';

/**
 * Addresses Amazon SES reported as bouncing or complaining. Email skips them; an admin can let
 * one through again, such as after the person fixed their mailbox.
 */
export function EmailSuppressions() {
  const [search, setSearch] = useState('');
  const list = useLoad(
    ['email-suppressions', search],
    () => listSuppressions(search),
    'Could not load blocked addresses.',
  );
  const form = useForm<{ search: string }>({ defaultValues: { search: '' } });
  const [unblocking, setUnblocking] = useState<string | null>(null);

  async function unblock(email: string) {
    if (!window.confirm(`Send email to ${email} again? Only do this if they fixed the problem.`))
      return;
    setUnblocking(email);
    try {
      await unblockAddress(email);
      toast.success(`${email} will get email again.`);
      list.reload();
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not unblock that address.'));
    } finally {
      setUnblocking(null);
    }
  }

  const page = list.data;
  return (
    <section className="email-settings-section" aria-labelledby="suppressions-heading">
      <h2 id="suppressions-heading">Blocked addresses</h2>
      <p>
        When Amazon SES reports that an address bounced, nothing more is sent to it. When someone
        marks an email as spam, they only get sign-in codes and password resets.
      </p>
      <form
        className="email-suppressions-search"
        role="search"
        onSubmit={(event) => {
          void form.handleSubmit((values) => setSearch(values.search))(event);
        }}
      >
        <label>
          Find an address
          <input
            placeholder="Search by email address"
            type="search"
            autoComplete="off"
            {...form.register('search')}
          />
        </label>
        <button className="btn btn-small" type="submit">
          Search
        </button>
      </form>
      {list.error && (
        <ErrorState size="inline" onRetry={list.reload}>
          {list.error}
        </ErrorState>
      )}
      {!page && !list.error && <Loading>Loading blocked addresses…</Loading>}
      {page && page.data.length === 0 && (
        <p className="newsletter-hint">{search ? 'No blocked address matches.' : 'None yet.'}</p>
      )}
      {page && page.data.length > 0 && (
        <ul className="email-suppressions">
          {page.data.map((item) => (
            <li key={item.email}>
              <span>
                <strong>{item.email}</strong>
                <small>
                  {suppressionReason(item)} · {new Date(item.updatedAt).toLocaleDateString('en-GB')}
                </small>
              </span>
              <button
                className="btn btn-small btn-ghost"
                type="button"
                disabled={unblocking === item.email}
                onClick={() => void unblock(item.email)}
              >
                {unblocking === item.email ? 'Unblocking…' : 'Unblock'}
              </button>
            </li>
          ))}
        </ul>
      )}
      {page && page.total > page.data.length && (
        <p className="newsletter-hint">
          Showing the newest {page.data.length} of {page.total}. Search to find others.
        </p>
      )}
    </section>
  );
}
