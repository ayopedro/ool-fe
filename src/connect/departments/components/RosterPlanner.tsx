import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Loading } from '../../../common/components/Loading';
import { monthsFrom } from '../../../common/calendar/month';
import { type Roster, type RosterTeam, rotaSpan } from '../../../common/departments/roster';
import { useRoster } from '../../../common/departments/queries';
import type { Member } from '../rosterFormat';
import { RosterEditor } from './RosterEditor';

/**
 * Plans the rota from one month for as many months as the leader chooses (up to six). Each month
 * is still kept as its own rota.
 */
export function RosterPlanner({
  team,
  month,
  members,
  canDelete,
  onClose,
  onDone,
}: {
  team: RosterTeam;
  month: string;
  members: Member[];
  canDelete: boolean;
  onClose: () => void;
  onDone: (saved: Roster | null) => void;
}) {
  const queryClient = useQueryClient();
  const [count, setCount] = useState(1);
  const months = monthsFrom(month, count);
  const span = rotaSpan(months);
  const { data: roster, error, reload } = useRoster(team.kind, team.id, span);

  function done(saved: Roster | null) {
    // Every month in the span may have changed.
    void queryClient.invalidateQueries({ queryKey: ['roster', team.kind, team.id] });
    onDone(saved);
  }

  if (error)
    return (
      <p className="dept-roster-empty" role="alert">
        {error}{' '}
        <button type="button" className="dept-roster-link" onClick={reload}>
          Try again
        </button>
      </p>
    );
  if (!roster || roster.month !== span) return <Loading>Loading the rota…</Loading>;
  return (
    <RosterEditor
      key={`${span}:${String(roster.updatedAt ?? 'new')}`}
      team={team}
      roster={roster}
      months={months}
      count={count}
      onCount={setCount}
      members={members}
      canDelete={canDelete}
      onClose={onClose}
      onSaved={(saved) => done(saved)}
      onDeleted={() => done(null)}
    />
  );
}
