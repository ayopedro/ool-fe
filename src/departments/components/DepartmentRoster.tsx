import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ClipboardList } from 'lucide-react';
import { useAuth } from '../../auth/useAuth';
import { Loading } from '../../components/Loading';
import { Modal } from '../../components/Modal';
import { addMonths, localToday, monthTitle } from '../../calendar/month';
import { getRoster } from '../roster';
import type { RosterTeam } from '../roster';
import { useLoad } from '../../hooks/useLoad';
import './DepartmentRoster.css';
import type { Member } from '../rosterFormat';
import { RosterTable } from './RosterTable';
import { RosterEditor } from './RosterEditor';

/**
 * A department's or group's monthly duty rota: dates down the side, roles across the top, a
 * person in each slot. Members see it (their own duties highlighted); the leader plans it.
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
  const {
    data: roster,
    setData: setRoster,
    error,
    reload,
    query,
  } = useLoad(
    ['roster', kind, id, month],
    () => getRoster({ kind, id }, month),
    'The rota could not be loaded.',
  );
  const loading = query.isPending;
  if (!canManage && !loading && roster && !roster.exists && !editing) return null;

  return (
    <section className="dept-roster" ref={section} aria-labelledby="dept-roster-title">
      <div className="dept-roster-head">
        <h2 id="dept-roster-title">
          <ClipboardList size={18} aria-hidden="true" />
          Rota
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
        <p className="dept-roster-empty" role="alert">
          {error}{' '}
          <button type="button" className="dept-roster-link" onClick={reload}>
            Try again
          </button>
        </p>
      ) : loading || !roster ? (
        <Loading>Loading the rota…</Loading>
      ) : roster.exists ? (
        <RosterTable roster={roster} myMemberId={myMemberId} />
      ) : (
        <div className="dept-wall-empty">
          <h3>No rota for {monthTitle(month)} yet</h3>
          <p>
            {canManage
              ? 'Plan who serves when for this month.'
              : 'The rota will appear here once it has been planned.'}
          </p>
          {canManage && (
            <button className="btn btn-small" type="button" onClick={() => onEditingChange(true)}>
              Plan it now
            </button>
          )}
        </div>
      )}
      {roster && (
        <Modal
          open={editing}
          size="large"
          title={`Plan the rota for ${monthTitle(month)}`}
          onClose={() => onEditingChange(false)}
        >
          <RosterEditor
            key={`${month}:${roster.updatedAt ?? 'new'}`}
            team={team}
            roster={roster}
            members={members}
            canDelete={canDelete}
            onClose={() => onEditingChange(false)}
            onSaved={(saved) => {
              setRoster(saved);
              onEditingChange(false);
            }}
            onDeleted={() => {
              onEditingChange(false);
              reload();
            }}
          />
        </Modal>
      )}
    </section>
  );
}
