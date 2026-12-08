import { useEffect, useState } from 'react';
import { Loading } from '../components/Loading';
import { usePortalPath } from '../hooks/usePortalPath';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft, Mail, Pencil, Plus, XCircle } from 'lucide-react';
import { useConfirmation } from '../components/Confirmation';
import {
  closeOffer,
  getMyActivity,
  offerStatusLabels,
  offerTypeLabels,
  requestStatusLabels,
} from '../help-bank/api';
import type { MyActivity } from '../help-bank/api';
import { OfferCover } from './HelpBank';
import './HelpBank.css';

const date = (value: string) =>
  new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));

export function HelpBankActivity() {
  const hb = usePortalPath();
  const confirm = useConfirmation();
  const [activity, setActivity] = useState<MyActivity | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getMyActivity()
      .then((value) => {
        if (active) {
          setActivity(value);
          setError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active)
          setError(
            failure instanceof Error ? failure.message : 'Your activity could not be loaded.',
          );
      });
    return () => {
      active = false;
    };
  }, [attempt]);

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
      toast.error(failure instanceof Error ? failure.message : 'The offer could not be closed.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="section help-form-page help-activity">
      <Link className="directory-back" to={hb('/help-bank')}>
        <ArrowLeft size={15} aria-hidden="true" />
        Help Bank
      </Link>
      <h1>My Help Bank activity</h1>
      <p className="help-form-intro">
        Your offers, the things you’re interested in and your requests for help.
      </p>
      {error ? (
        <div className="directory-empty" role="alert">
          <p>{error}</p>
          <button
            className="btn btn-small"
            type="button"
            onClick={() => {
              setError(null);
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </button>
        </div>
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
              <p className="help-activity-empty">You haven’t shared anything yet.</p>
            ) : (
              <ul className="help-activity-list">
                {activity.offers.map((offer) => (
                  <li key={offer.id} className="help-activity-offer">
                    <OfferCover offer={offer} />
                    <div className="help-activity-body">
                      <div className="group-card-tags">
                        <span className={`help-status help-status-${offer.status.toLowerCase()}`}>
                          {offerStatusLabels[offer.status]}
                        </span>
                        <span className="group-tag">{offerTypeLabels[offer.type]}</span>
                      </div>
                      <h3>{offer.title}</h3>
                      <p className="help-activity-meta">Shared {date(offer.createdAt)}</p>
                      {offer.reviewNote && (
                        <p className="help-review-note">
                          <strong>Note from the Help Bank team:</strong> {offer.reviewNote}
                        </p>
                      )}
                      {offer.interests.length > 0 && (
                        <div className="help-interests">
                          <p>
                            <strong>
                              {offer.interests.length}{' '}
                              {offer.interests.length === 1 ? 'person is' : 'people are'} interested
                            </strong>
                          </p>
                          <ul>
                            {offer.interests.map((interest) => (
                              <li key={interest.email}>
                                <span>{interest.name ?? 'A member'}</span>
                                {interest.message && <q>{interest.message}</q>}
                                <a
                                  href={`mailto:${interest.email}?subject=${encodeURIComponent(`Your interest in “${offer.title}”`)}`}
                                >
                                  <Mail size={14} aria-hidden="true" />
                                  {interest.email}
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {offer.status !== 'CLOSED' && offer.status !== 'DECLINED' && (
                        <div className="help-activity-actions">
                          <Link
                            className="admin-outline-button"
                            to={hb(`/help-bank/offer?edit=${encodeURIComponent(offer.id)}`)}
                          >
                            <Pencil size={15} aria-hidden="true" />
                            Edit
                          </Link>
                          <button
                            className="admin-outline-button"
                            type="button"
                            disabled={busy === offer.id}
                            onClick={() => {
                              void close(offer.id, offer.title);
                            }}
                          >
                            <XCircle size={15} aria-hidden="true" />
                            Close offer
                          </button>
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section aria-labelledby="my-interests">
            <div className="help-activity-heading">
              <h2 id="my-interests">Things I’m interested in</h2>
            </div>
            {activity.interests.length === 0 ? (
              <p className="help-activity-empty">
                When you show interest in an offer, it appears here.
              </p>
            ) : (
              <ul className="help-activity-simple">
                {activity.interests.map((item) => (
                  <li key={item.id}>
                    <strong>{item.title}</strong>
                    <span>
                      {offerTypeLabels[item.type]} ·{' '}
                      {item.status === 'APPROVED' ? 'Still available' : 'No longer listed'} ·{' '}
                      {date(item.createdAt)}
                    </span>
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
              <p className="help-activity-empty">
                Requests are private to the Help Bank team and the pastor.
              </p>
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
