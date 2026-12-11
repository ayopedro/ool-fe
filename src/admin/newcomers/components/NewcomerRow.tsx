import { HandHeart } from 'lucide-react';
import { formatDateTime } from '../../../common/lib/dates';
import { interestLabel, type listNewcomers } from '../../../common/newcomers/api/newcomers';
import { StatusPill } from './StatusPill';

type Newcomer = Awaited<ReturnType<typeof listNewcomers>>['data'][number];

export function NewcomerRow({ person, onOpen }: { person: Newcomer; onOpen: () => void }) {
  return (
    <li>
      <button type="button" onClick={onOpen}>
        <span className="new-members-avatar" aria-hidden="true">
          {`${person.firstName[0] ?? ''}${person.lastName[0] ?? ''}`.toUpperCase()}
        </span>
        <span className="new-members-main">
          <strong>
            {person.name}
            {person.wantsVisit && (
              <span className="new-members-flag">
                <HandHeart size={13} aria-hidden="true" />
                Wants a call or visit
              </span>
            )}
          </strong>
          <small>{[person.email, person.phone, person.area].filter(Boolean).join(' · ')}</small>
          {person.interests.length > 0 && (
            <span className="new-members-interests">
              {person.interests.map((item) => (
                <span key={item}>{interestLabel(item)}</span>
              ))}
            </span>
          )}
        </span>
        <span className="new-members-meta">
          <StatusPill status={person.status} />
          <small>{person.assignedTo ? `With ${person.assignedTo.name}` : 'Not assigned'}</small>
          <small>
            {formatDateTime(person.createdAt)}
            {person.source === 'team' ? ' · added by the team' : ''}
          </small>
        </span>
      </button>
    </li>
  );
}
