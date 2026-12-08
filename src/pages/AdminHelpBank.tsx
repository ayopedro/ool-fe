import { useEffect, useState } from 'react';
import { Loading } from '../components/Loading';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Check, ExternalLink, Mail, MessageSquareWarning, Phone, X } from 'lucide-react';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { Modal } from '../components/Modal';
import {
  decideOffer,
  getReviewOffers,
  getReviewRequests,
  offerStatusLabels,
  offerTypeLabels,
  requestStatusLabels,
  setRequestStatus,
} from '../help-bank/api';
import type { OfferStatus, RequestStatus, ReviewOffer, ReviewRequest } from '../help-bank/api';
import { OfferCover } from './HelpBank';
import './AdminDashboard.css';
import './HelpBank.css';

type Decision = 'APPROVED' | 'CHANGES_REQUESTED' | 'DECLINED';
const offerTabs: OfferStatus[] = ['PENDING', 'APPROVED', 'CHANGES_REQUESTED', 'DECLINED', 'CLOSED'];
const date = (value: string) =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
const message = (failure: unknown, fallback: string) =>
  failure instanceof Error ? failure.message : fallback;

export function AdminHelpBank() {
  const [tab, setTab] = useState<'offers' | 'requests'>('offers');
  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="COMMUNITY"
        title="Help Bank"
        description="Review offers before they appear publicly, and follow up private requests for help."
        actions={
          <Link className="admin-outline-button" to="/help-bank">
            <ExternalLink size={16} aria-hidden="true" />
            View Help Bank
          </Link>
        }
      />
      <div
        className="directory-filters help-admin-tabs"
        role="tablist"
        aria-label="Help Bank sections"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'offers'}
          aria-pressed={tab === 'offers'}
          onClick={() => setTab('offers')}
        >
          Offers
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'requests'}
          aria-pressed={tab === 'requests'}
          onClick={() => setTab('requests')}
        >
          Requests for help
        </button>
      </div>
      {tab === 'offers' ? <OfferReview /> : <RequestReview />}
    </div>
  );
}

function OfferReview() {
  const [status, setStatus] = useState<OfferStatus>('PENDING');
  const [offers, setOffers] = useState<ReviewOffer[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [deciding, setDeciding] = useState<{
    offer: ReviewOffer;
    decision: Decision;
  } | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    getReviewOffers(status)
      .then((items) => {
        if (active) {
          setOffers(items);
          setError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active) setError(message(failure, 'Offers could not be loaded.'));
      });
    return () => {
      active = false;
    };
  }, [status, attempt]);

  async function submit() {
    if (!deciding || busy) return;
    if (deciding.decision !== 'APPROVED' && !note.trim()) {
      toast.error('Add a note so they know what to change.');
      return;
    }
    setBusy(true);
    try {
      await decideOffer(deciding.offer.id, deciding.decision, note);
      setOffers((current) => current?.filter((offer) => offer.id !== deciding.offer.id) ?? null);
      toast.success(
        deciding.decision === 'APPROVED'
          ? 'Offer approved and now live.'
          : deciding.decision === 'DECLINED'
            ? 'Offer declined.'
            : 'Changes requested.',
      );
      setDeciding(null);
      setNote('');
    } catch (failure) {
      toast.error(message(failure, 'The decision could not be saved.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="directory-filters help-admin-status" role="group" aria-label="Offer status">
        {offerTabs.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={status === value}
            onClick={() => {
              if (value !== status) {
                setOffers(null);
                setStatus(value);
              }
            }}
          >
            {offerStatusLabels[value]}
          </button>
        ))}
      </div>
      {error ? (
        <div className="admin-empty-state" role="alert">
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
      ) : !offers ? (
        <Loading>Loading offers…</Loading>
      ) : offers.length === 0 ? (
        <div className="admin-empty-state">
          <h2>{status === 'PENDING' ? 'All caught up' : 'Nothing here'}</h2>
          <p>
            {status === 'PENDING'
              ? 'New offers will appear here for review.'
              : `No offers are ${offerStatusLabels[status].toLowerCase()}.`}
          </p>
        </div>
      ) : (
        <ul className="help-review-list">
          {offers.map((offer) => (
            <li key={offer.id} className="help-review-card">
              <OfferCover offer={offer} />
              <div className="help-review-body">
                <div className="group-card-tags">
                  <span className="group-tag">{offerTypeLabels[offer.type]}</span>
                  <span className="group-tag">{offer.category}</span>
                  {offer.interestCount > 0 && (
                    <span className="group-tag">{offer.interestCount} interested</span>
                  )}
                </div>
                <h3>{offer.title}</h3>
                <p>{offer.description}</p>
                {(offer.location || offer.roomPrice) && (
                  <p className="help-activity-meta">
                    {[offer.roomPrice, offer.roomAvailability, offer.location]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}
                <p className="help-activity-meta">
                  From {offer.ownerName ?? 'a member'} ·{' '}
                  <a href={`mailto:${offer.ownerEmail}`}>{offer.ownerEmail}</a> ·{' '}
                  {date(offer.createdAt)}
                </p>
                {offer.reviewNote && (
                  <p className="help-review-note">
                    <strong>Last note:</strong> {offer.reviewNote}
                  </p>
                )}
                <div className="help-activity-actions">
                  {status !== 'APPROVED' && (
                    <button
                      className="btn btn-small"
                      type="button"
                      onClick={() => {
                        setNote('');
                        setDeciding({ offer, decision: 'APPROVED' });
                      }}
                    >
                      <Check size={16} aria-hidden="true" />
                      Approve
                    </button>
                  )}
                  <button
                    className="admin-outline-button"
                    type="button"
                    onClick={() => {
                      setNote('');
                      setDeciding({ offer, decision: 'CHANGES_REQUESTED' });
                    }}
                  >
                    <MessageSquareWarning size={16} aria-hidden="true" />
                    Request changes
                  </button>
                  {status !== 'DECLINED' && (
                    <button
                      className="admin-outline-button"
                      type="button"
                      onClick={() => {
                        setNote('');
                        setDeciding({ offer, decision: 'DECLINED' });
                      }}
                    >
                      <X size={16} aria-hidden="true" />
                      Decline
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {deciding && (
        <Modal
          open
          title={
            deciding.decision === 'APPROVED'
              ? `Approve “${deciding.offer.title}”?`
              : deciding.decision === 'DECLINED'
                ? `Decline “${deciding.offer.title}”?`
                : `Request changes to “${deciding.offer.title}”`
          }
          description={
            deciding.decision === 'APPROVED'
              ? 'It will appear publicly in the Help Bank straight away.'
              : 'Your note is shown to the person who shared it.'
          }
          onClose={() => setDeciding(null)}
          footer={
            <>
              <button
                className="btn btn-ghost btn-small"
                type="button"
                onClick={() => setDeciding(null)}
              >
                Cancel
              </button>
              <button
                className="btn btn-small"
                type="button"
                disabled={busy}
                onClick={() => {
                  void submit();
                }}
              >
                {busy
                  ? 'Saving…'
                  : deciding.decision === 'APPROVED'
                    ? 'Approve'
                    : deciding.decision === 'DECLINED'
                      ? 'Decline offer'
                      : 'Send note'}
              </button>
            </>
          }
        >
          <label className="help-modal-field">
            Note to {deciding.offer.ownerName ?? 'the member'}{' '}
            {deciding.decision === 'APPROVED' && <span className="prayer-optional">Optional</span>}
            <textarea
              rows={4}
              maxLength={500}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder={
                deciding.decision === 'APPROVED'
                  ? 'e.g. Thank you for sharing this!'
                  : 'e.g. Please remove the house number from the location.'
              }
              autoFocus
            />
          </label>
        </Modal>
      )}
    </>
  );
}

function RequestReview() {
  const [status, setStatus] = useState<RequestStatus | undefined>(undefined);
  const [requests, setRequests] = useState<ReviewRequest[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getReviewRequests(status)
      .then((items) => {
        if (active) {
          setRequests(items);
          setError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active) setError(message(failure, 'Requests could not be loaded.'));
      });
    return () => {
      active = false;
    };
  }, [status, attempt]);

  async function change(request: ReviewRequest, next: RequestStatus) {
    if (busy) return;
    setBusy(request.id);
    try {
      await setRequestStatus(request.id, next);
      setRequests(
        (current) =>
          current?.map((item) => (item.id === request.id ? { ...item, status: next } : item)) ??
          null,
      );
      toast.success('Request updated.');
    } catch (failure) {
      toast.error(message(failure, 'The request could not be updated.'));
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <p className="admin-access-notice help-admin-private">
        Requests are private. Only Help Bank moderators and super admins can see them.
      </p>
      <div className="directory-filters help-admin-status" role="group" aria-label="Request status">
        <button
          type="button"
          aria-pressed={status === undefined}
          onClick={() => {
            setRequests(null);
            setStatus(undefined);
          }}
        >
          Needs attention
        </button>
        {(['OPEN', 'IN_PROGRESS', 'RESOLVED'] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={status === value}
            onClick={() => {
              if (value !== status) {
                setRequests(null);
                setStatus(value);
              }
            }}
          >
            {requestStatusLabels[value]}
          </button>
        ))}
      </div>
      {error ? (
        <div className="admin-empty-state" role="alert">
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
      ) : !requests ? (
        <Loading>Loading requests…</Loading>
      ) : requests.length === 0 ? (
        <div className="admin-empty-state">
          <h2>No requests here</h2>
          <p>Requests for help from members will appear here.</p>
        </div>
      ) : (
        <ul className="help-request-list">
          {requests.map((request) => (
            <li key={request.id} className="help-request-card">
              <div className="help-request-top">
                <h3>{request.title}</h3>
                <span className={`help-status help-status-${request.status.toLowerCase()}`}>
                  {requestStatusLabels[request.status]}
                </span>
              </div>
              <p>{request.details}</p>
              <p className="help-activity-meta">
                {request.requesterName ?? 'A member'} · {date(request.createdAt)}
              </p>
              <div className="help-request-contact">
                <a
                  href={`mailto:${request.requesterEmail}?subject=${encodeURIComponent(`Your request: ${request.title}`)}`}
                >
                  <Mail size={15} aria-hidden="true" />
                  {request.requesterEmail}
                </a>
                {request.requesterPhone && (
                  <a href={`tel:${request.requesterPhone}`}>
                    <Phone size={15} aria-hidden="true" />
                    {request.requesterPhone}
                  </a>
                )}
              </div>
              <label className="help-request-status">
                Status
                <select
                  value={request.status}
                  disabled={busy === request.id}
                  onChange={(event) => {
                    void change(request, event.target.value as RequestStatus);
                  }}
                >
                  {(['OPEN', 'IN_PROGRESS', 'RESOLVED'] as const).map((value) => (
                    <option key={value} value={value}>
                      {requestStatusLabels[value]}
                    </option>
                  ))}
                </select>
              </label>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
