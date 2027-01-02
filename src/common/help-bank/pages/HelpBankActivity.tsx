import { useState } from 'react';
import { Loading } from '../../components/Loading';
import { usePortalPath } from '../../hooks/usePortalPath';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft, Plus } from 'lucide-react';
import { useConfirmation } from '../../components/useConfirmation';
import { closeOffer } from '../api/help-bank';
import { offerTypeLabels, requestStatusLabels } from '../labels';
import { MyOfferItem } from '../components/MyOfferItem';
import { OfferContactLink } from '../components/OfferContactLink';
import { dayDate as date } from '../reviewFormat';
import { errorMessage } from '../../lib/errors';
import './HelpBank.css';
import { useMyActivity } from '../queries';
import { EmptyState, ErrorState } from '../../components/StateMessage';

export function HelpBankActivity() {
  const hb = usePortalPath();
  const confirm = useConfirmation();
  const [busy, setBusy] = useState<string | null>(null);

  const { data: activity, setData: setActivity, error, reload } = useMyActivity();

  async function close(id: string, title: string) {
    if (
      busy ||
      !(await confirm({
        message: `Close “${title}”? It will be removed from the Help Bank.`,
        confirmLabel: 'Close offer',
      }))
    )
      return;
    setBusy(id);
    try {
      await closeOffer(id);
      setActivity(
        (current) =>
          current && {
            ...current,
            offers: current.offers.map((offer) =>
              offer.id === id ? { ...offer, status: 'CLOSED' } : offer,
            ),
          },
      );
      toast.success('Offer closed.');
    } catch (failure) {
      toast.error(errorMessage(failure, 'The offer could not be closed.'));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="section help-form-page help-activity">
      <Link className="directory-back" to={hb('/help-bank')}>
        <ArrowLeft size={16} aria-hidden="true" />
        Help Bank
      </Link>
      <h1>My Help Bank activity</h1>
      <p className="help-form-intro">
        Your offers, the things you&rsquo;re interested in and your requests for help.
      </p>
      {error ? (
        <ErrorState onRetry={reload}>{error}</ErrorState>
      ) : !activity ? (
        <Loading>Loading your activity…</Loading>
      ) : (
        <>
          <section aria-labelledby="my-offers">
            <div className="help-activity-heading">
              <h2 id="my-offers">My offers</h2>
              <Link className="btn btn-small" to={hb('/help-bank/offer')}>
                <Plus size={16} aria-hidden="true" />
                Share an offer
              </Link>
            </div>
            {activity.offers.length === 0 ? (
              <EmptyState size="inline">You haven&rsquo;t shared anything yet.</EmptyState>
            ) : (
              <ul className="help-activity-list">
                {activity.offers.map((offer) => (
                  <MyOfferItem
                    key={offer.id}
                    offer={offer}
                    busy={busy === offer.id}
                    onClose={() => {
                      void close(offer.id, offer.title);
                    }}
                    onChanged={reload}
                  />
                ))}
              </ul>
            )}
          </section>
          <section aria-labelledby="my-interests">
            <div className="help-activity-heading">
              <h2 id="my-interests">Things I&rsquo;m interested in</h2>
            </div>
            {activity.interests.length === 0 ? (
              <EmptyState size="inline">
                When you show interest in an offer, it appears here.
              </EmptyState>
            ) : (
              <ul className="help-activity-simple">
                {activity.interests.map((item) => (
                  <li key={item.id}>
                    <strong>{item.title}</strong>
                    <span>
                      {offerTypeLabels[item.type]} ·{' '}
                      {item.receivedByMe
                        ? item.type === 'SERVICE'
                          ? 'You were helped'
                          : 'It went to you'
                        : item.status === 'APPROVED'
                          ? 'Still available'
                          : item.status === 'TAKEN'
                            ? 'Taken'
                            : 'No longer listed'}{' '}
                      · {date(item.createdAt)}
                    </span>
                    <OfferContactLink offer={item} />
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section aria-labelledby="my-requests">
            <div className="help-activity-heading">
              <h2 id="my-requests">My requests for help</h2>
              <Link className="admin-outline-button" to={hb('/help-bank/request')}>
                Ask for help
              </Link>
            </div>
            {activity.requests.length === 0 ? (
              <EmptyState size="inline">
                Requests are private to the Help Bank team and the pastor.
              </EmptyState>
            ) : (
              <ul className="help-activity-simple">
                {activity.requests.map((request) => (
                  <li key={request.id}>
                    <strong>{request.title}</strong>
                    <span>
                      <span className={`help-status help-status-${request.status.toLowerCase()}`}>
                        {requestStatusLabels[request.status]}
                      </span>{' '}
                      · {date(request.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
