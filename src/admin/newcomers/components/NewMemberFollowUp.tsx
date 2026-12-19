import { Send, UserCheck } from 'lucide-react';
import { formatDateTime } from '../../../common/lib/dates';
import {
  inviteNewcomer,
  updateNewcomer,
  STATUS_LABELS,
  type NewcomerDetail,
  type NewcomerStatus,
} from '../../../common/newcomers/api/newcomers';
import { useConfirmation } from '../../../common/components/useConfirmation';
import { statuses } from '../statuses';
import type { NewcomerDetailState } from '../useNewcomerDetail';

type Props = { id: string; person: NewcomerDetail; state: NewcomerDetailState };

/** Their progress, who follows them up, and their Oasis Connect account. */
export function NewMemberFollowUp({ id, person, state }: Props) {
  const { team, busy, run } = state;
  const confirm = useConfirmation();
  return (
    <>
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
            {person.assignedTo && !team.some((member) => member.id === person.assignedTo?.id) && (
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
            : 'No Oasis Connect account. Only invite them if they ask for one.'}
        </span>
        {person.email && (
          <button
            className="admin-outline-button"
            type="button"
            disabled={Boolean(busy)}
            onClick={() => {
              // Nobody is invited unless they asked: check before creating an account.
              void (async () => {
                if (
                  !person.userId &&
                  !(await confirm({
                    message: `Only invite ${person.firstName} if they asked for an Oasis Connect account. Send the invitation?`,
                    confirmLabel: 'Send invitation',
                  }))
                )
                  return;
                await run(
                  'invite',
                  () => inviteNewcomer(id),
                  (value) =>
                    value.account === 'existing'
                      ? 'They already have an account.'
                      : 'Invitation emailed.',
                );
              })();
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
    </>
  );
}
