import { useLoad } from '../../hooks/useLoad';
import {
  getNewcomer,
  getFollowUpTeam,
  type NewcomerDetail,
  type NewcomerStatus,
  updateNewcomer,
  STATUS_LABELS,
  inviteNewcomer,
  interestLabel,
  addNewcomerNote,
} from '../api/newcomers';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { errorMessage } from '../../lib/errors';
import { Modal } from '../../components/Modal';
import { formatDateTime } from '../../lib/dates';
import { Loading } from '../../components/Loading';
import { Mail, Phone, MapPin, UserCheck, Send, MessageSquare } from 'lucide-react';
import { statuses } from '../statuses';

export function NewMemberDetail({
  id,
  onClose,
  onChanged,
}: {
  id: string;
  onClose: () => void;
  onChanged: () => void;
}) {
  const {
    data: person,
    setData: setPerson,
    error,
  } = useLoad(
    ['newcomers', 'detail', id],
    () => getNewcomer(id),
    'This person could not be loaded.',
  );
  // Assigning is optional: without the team, there's no one to choose.
  const team = useQuery({ queryKey: ['newcomers', 'team'], queryFn: getFollowUpTeam }).data ?? [];
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  async function run(
    label: string,
    action: () => Promise<NewcomerDetail>,
    success: (value: NewcomerDetail) => string,
  ) {
    if (busy) return;
    setBusy(label);
    try {
      const value = await action();
      setPerson(value);
      toast.success(success(value));
      onChanged();
    } catch (failure) {
      toast.error(errorMessage(failure, 'That didn’t work. Please try again.'));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Modal
      open
      size="large"
      title={person?.name ?? 'New member'}
      description={
        person
          ? `${person.source === 'team' ? 'Added by the team' : 'Filled in the website form'} on ${formatDateTime(person.createdAt)}`
          : undefined
      }
      onClose={onClose}
    >
      {error ? (
        <p role="alert">{error}</p>
      ) : !person ? (
        <Loading>Loading…</Loading>
      ) : (
        <div className="new-member-detail">
          <div className="new-member-contact">
            {person.email && (
              <a href={`mailto:${person.email}`}>
                <Mail size={15} aria-hidden="true" />
                {person.email}
              </a>
            )}
            {person.phone && (
              <a href={`tel:${person.phone.replace(/[^\d+]/g, '')}`}>
                <Phone size={15} aria-hidden="true" />
                {person.phone}
              </a>
            )}
            {person.area && (
              <span>
                <MapPin size={15} aria-hidden="true" />
                {person.area}
              </span>
            )}
          </div>
          <div className="new-member-controls">
            <label>
              Progress
              <select
                value={person.status}
                disabled={Boolean(busy)}
                onChange={(event) => {
                  const next = event.target.value as NewcomerStatus;
                  void run(
                    'status',
                    () => updateNewcomer(id, { status: next }),
                    () => `Marked as ${STATUS_LABELS[next].toLowerCase()}.`,
                  );
                }}
              >
                {statuses.map((value) => (
                  <option key={value} value={value}>
                    {STATUS_LABELS[value]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Followed up by
              <select
                value={person.assignedTo?.id ?? ''}
                disabled={Boolean(busy)}
                onChange={(event) => {
                  const next = event.target.value || null;
                  void run(
                    'assign',
                    () => updateNewcomer(id, { assignedToUserId: next }),
                    (value) =>
                      value.assignedTo ? `Assigned to ${value.assignedTo.name}.` : 'Unassigned.',
                  );
                }}
              >
                <option value="">No one yet</option>
                {person.assignedTo &&
                  !team.some((member) => member.id === person.assignedTo?.id) && (
                    <option value={person.assignedTo.id}>{person.assignedTo.name}</option>
                  )}
                {team.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="new-member-account">
            <UserCheck size={18} aria-hidden="true" />
            <span>
              {person.userId
                ? person.invitedAt
                  ? `Invited to Oasis Connect on ${formatDateTime(person.invitedAt)}.`
                  : 'Has an Oasis Connect account.'
                : 'No Oasis Connect account yet.'}
            </span>
            {person.email && (
              <button
                className="admin-outline-button"
                type="button"
                disabled={Boolean(busy)}
                onClick={() => {
                  void run(
                    'invite',
                    () => inviteNewcomer(id),
                    (value) =>
                      value.account === 'existing'
                        ? 'They already have an account.'
                        : 'Invitation emailed.',
                  );
                }}
              >
                <Send size={15} aria-hidden="true" />
                {busy === 'invite'
                  ? 'Sending…'
                  : person.invitedAt
                    ? 'Resend invitation'
                    : person.userId
                      ? 'Check account'
                      : 'Create account and invite'}
              </button>
            )}
          </div>
          <dl className="new-member-facts">
            {person.heardFrom && (
              <div>
                <dt>Heard about us</dt>
                <dd>{person.heardFrom}</dd>
              </div>
            )}
            {person.interests.length > 0 && (
              <div>
                <dt>Interested in</dt>
                <dd className="new-members-interests">
                  {person.interests.map((item) => (
                    <span key={item}>{interestLabel(item)}</span>
                  ))}
                </dd>
              </div>
            )}
            <div>
              <dt>Call or visit</dt>
              <dd>
                {person.wantsVisit ? 'Yes, they’d like someone to get in touch' : 'Not requested'}
              </dd>
            </div>
            {person.prayerRequest && (
              <div>
                <dt>Prayer request</dt>
                <dd>{person.prayerRequest}</dd>
              </div>
            )}
            {person.message && (
              <div>
                <dt>Anything else</dt>
                <dd>{person.message}</dd>
              </div>
            )}
          </dl>
          <section className="new-member-notes" aria-labelledby="new-member-notes">
            <h3 id="new-member-notes">
              <MessageSquare size={16} aria-hidden="true" />
              Follow-up notes
            </h3>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                const body = note.trim();
                if (body)
                  void run(
                    'note',
                    () => addNewcomerNote(id, body),
                    () => {
                      setNote('');
                      return 'Note added.';
                    },
                  );
              }}
            >
              <label className="sr-only" htmlFor="new-member-note">
                Add a note
              </label>
              <textarea
                id="new-member-note"
                rows={2}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                maxLength={2000}
                placeholder="e.g. Called on Tuesday, coming to the youth service on Friday"
              />
              <button
                className="btn btn-small"
                type="submit"
                disabled={!note.trim() || busy === 'note'}
              >
                {busy === 'note' ? 'Adding…' : 'Add note'}
              </button>
            </form>
            {person.notes.length === 0 ? (
              <p className="new-member-muted">No notes yet.</p>
            ) : (
              <ol>
                {person.notes.map((item) => (
                  <li key={item.id}>
                    <p>{item.body}</p>
                    <small>
                      {item.authorName} · {formatDateTime(item.createdAt)}
                    </small>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      )}
    </Modal>
  );
}
