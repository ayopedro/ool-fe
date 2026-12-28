import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ClipboardList } from 'lucide-react';
import { useAuth } from '../../../common/auth/useAuth';
import { Loading } from '../../../common/components/Loading';
import { Modal } from '../../../common/components/Modal';
import { addMonths, localToday, monthTitle } from '../../../common/calendar/month';
import type { RosterTeam } from '../../../common/departments/roster';
import './DepartmentRoster.css';
import type { Member } from '../rosterFormat';
import { RosterTable } from './RosterTable';
import { RosterPlanner } from './RosterPlanner';
import { useRoster } from '../../../common/departments/queries';
import { EmptyState, ErrorState } from '../../../common/components/StateMessage';

/**
 * A department's, group's or house fellowship's duty rota, shown a month at a time: dates down the side, roles
 * across the top, a person in each slot. Members see it (their own duties highlighted); the leader plans it, for
 * one month or several at once.
 */
export function DepartmentRoster({
  team,
  members,
  canManage,
  canDelete,
  editing,
  onEditingChange,
}: {
  team: RosterTeam;
  members: Member[];
  canManage: boolean;
  canDelete: boolean;
  editing: boolean;
  onEditingChange: (editing: boolean) => void;
}) {
  const { user } = useAuth();
  const myMemberId = user?.profile?.id;
  const [month, setMonth] = useState(localToday().slice(0, 7));
  const { kind, id } = team;
  const section = useRef<HTMLElement>(null);
  const { data: roster, error, reload, query } = useRoster(kind, id, month);
  const loading = query.isPending;
  if (!canManage && !loading && roster && !roster.exists && !editing) return null;

  return (
    <section className="dept-roster" ref={section} aria-labelledby="dept-roster-title">
      <div className="dept-roster-head">
        <h2 id="dept-roster-title">
          <ClipboardList size={20} aria-hidden="true" />
          {team.kind === 'fellowships' ? 'Hosting rota' : 'Rota'}
        </h2>
        <div className="dept-roster-month">
          <button
            type="button"
            aria-label="Previous month"
            disabled={editing}
            onClick={() => setMonth(addMonths(month, -1))}
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <span aria-live="polite">{monthTitle(month)}</span>
          <button
            type="button"
            aria-label="Next month"
            disabled={editing}
            onClick={() => setMonth(addMonths(month, 1))}
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
      {error ? (
        <ErrorState size="inline" onRetry={reload}>
          {error}
        </ErrorState>
      ) : loading || !roster ? (
        <Loading>Loading the rota…</Loading>
      ) : roster.exists ? (
        <RosterTable roster={roster} myMemberId={myMemberId} />
      ) : (
        <EmptyState
          title={<>No rota for {monthTitle(month)} yet</>}
          action={
            <>
              {canManage && (
                <button
                  className="btn btn-small"
                  type="button"
                  onClick={() => onEditingChange(true)}
                >
                  Plan it now
                </button>
              )}
            </>
          }
        >
          {canManage
            ? team.kind === 'fellowships'
              ? 'Plan who hosts on each meeting day, for this month or the next few.'
              : 'Plan who serves when, for this month or the next few.'
            : 'The rota will appear here once it has been planned.'}
        </EmptyState>
      )}
      <Modal
        open={editing}
        size="large"
        title={team.kind === 'fellowships' ? 'Plan the hosting rota' : 'Plan the rota'}
        onClose={() => onEditingChange(false)}
      >
        {editing && (
          <RosterPlanner
            team={team}
            month={month}
            members={members}
            canDelete={canDelete}
            onClose={() => onEditingChange(false)}
            onDone={() => onEditingChange(false)}
          />
        )}
      </Modal>
    </section>
  );
}
