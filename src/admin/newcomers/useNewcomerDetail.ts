import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useLoad } from '../../common/hooks/useLoad';
import { errorMessage } from '../../common/lib/errors';
import {
  getFollowUpTeam,
  getNewcomer,
  type NewcomerDetail,
} from '../../common/newcomers/api/newcomers';

/** One new person's details, the follow-up team, and running a change against them. */
export function useNewcomerDetail(id: string, onChanged: () => void) {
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
  // The change being made: 'status', 'assign', 'invite' or 'note'.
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

  return { person, error, team, busy, run };
}

export type NewcomerDetailState = ReturnType<typeof useNewcomerDetail>;
