import { useState } from 'react';
import { toast } from 'sonner';
import { Check, X } from 'lucide-react';
import { useAuth } from '../../auth/useAuth';
import { RosterButton, RosterList, RosterSection } from '../../groups/components/MemberRoster';
import { errorMessage } from '../../lib/errors';
import { useLoad } from '../../hooks/useLoad';

type JoinRequest = {
  createdAt: string;
  member: { id: string; firstName: string; lastName: string };
};

/**
 * Requests to join a department or group, for its leader and admins who manage members. Renders
 * nothing when there are none, or when the viewer isn't allowed to see them.
 */
export function DepartmentRequests({
  departmentId,
  kind = 'departments',
  onResolved,
  alwaysShow = false,
}: {
  departmentId: string;
  kind?: 'departments' | 'groups';
  onResolved?: () => void;
  alwaysShow?: boolean;
}) {
  const { request } = useAuth();
  // Someone who may not see the requests gets an error: then show nothing.
  const {
    data: items,
    setData: setItems,
    query,
  } = useLoad(
    [kind, departmentId, 'requests'],
    () => request<JoinRequest[]>(`${kind}/${encodeURIComponent(departmentId)}/requests`),
    'Could not load requests.',
  );
  const [busy, setBusy] = useState(false);

  async function resolve(memberId: string, name: string, approve: boolean) {
    if (busy) return;
    setBusy(true);
    try {
      const path = `${kind}/${encodeURIComponent(departmentId)}/requests/${encodeURIComponent(memberId)}`;
      await request(approve ? `${path}/approve` : path, approve ? 'POST' : 'DELETE');
      setItems((current) => current?.filter((item) => item.member.id !== memberId));
      toast.success(approve ? `${name} has joined.` : 'Request declined.');
      onResolved?.();
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not update the request.'));
    } finally {
      setBusy(false);
    }
  }

  if (query.isError || !items || (!items.length && !alwaysShow)) return null;
  return (
    <RosterSection title="Requests to join" count={items.length}>
      <RosterList
        label="Requests to join"
        empty="No one is waiting to join."
        people={items.map((item) => ({
          id: item.member.id,
          name: `${item.member.firstName} ${item.member.lastName}`,
          note: `Asked ${new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(new Date(item.createdAt))}`,
        }))}
        actions={(person) => (
          <>
            <RosterButton
              label={`Approve ${person.name}`}
              tone="add"
              disabled={busy}
              onClick={() => {
                void resolve(person.id, person.name, true);
              }}
            >
              <Check size={17} aria-hidden="true" />
            </RosterButton>
            <RosterButton
              label={`Decline ${person.name}`}
              tone="danger"
              disabled={busy}
              onClick={() => {
                void resolve(person.id, person.name, false);
              }}
            >
              <X size={17} aria-hidden="true" />
            </RosterButton>
          </>
        )}
      />
    </RosterSection>
  );
}
