import { useState } from 'react';
import { toast } from 'sonner';
import { Ban } from 'lucide-react';
import { useConfirmation } from '../../../common/components/useConfirmation';
import { blockMember, unblockMember } from '../../../common/safety/api/safety';
import type { BlockedPerson } from '../../../common/safety/api/safety';
import { errorMessage } from '../../../common/lib/errors';
import '../../../common/safety/components/safety.css';
import { useBlocked } from '../../../common/safety/queries';
import { EmptyState } from '../../../common/components/StateMessage';

/** Block or unblock someone from their profile. */
export function BlockButton({ memberId, name }: { memberId: string; name: string }) {
  const confirm = useConfirmation();
  const blockedList = useBlocked();
  // If the list can't load, offer to block.
  const blocked = blockedList.data
    ? blockedList.data.some((person) => person.memberId === memberId)
    : blockedList.error
      ? false
      : null;
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (busy || blocked === null) return;
    if (
      !blocked &&
      !(await confirm({
        message: `Block ${name}? You won’t see their posts, replies or comments. They aren’t told.`,
        confirmLabel: 'Block',
      }))
    )
      return;
    setBusy(true);
    try {
      if (blocked) await unblockMember(memberId);
      else await blockMember(memberId);
      void blockedList.query.refetch();
      toast.success(blocked ? `${name} is unblocked.` : `${name} is blocked.`);
    } catch (failure) {
      toast.error(errorMessage(failure, 'That didn’t work. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      className="report-button"
      type="button"
      disabled={busy || blocked === null}
      onClick={() => {
        void toggle();
      }}
    >
      <Ban size={16} aria-hidden="true" />
      <span>{blocked ? 'Unblock' : 'Block'}</span>
    </button>
  );
}

/** The people you've blocked, for your profile settings. */
export function BlockedPeople() {
  const { data: people, setData: setPeople, error } = useBlocked();
  const [busy, setBusy] = useState<string | null>(null);

  async function unblock(person: BlockedPerson) {
    if (busy) return;
    setBusy(person.memberId);
    try {
      await unblockMember(person.memberId);
      setPeople((current) => current?.filter((item) => item.memberId !== person.memberId));
      toast.success(`${person.displayName} is unblocked.`);
    } catch (failure) {
      toast.error(errorMessage(failure, 'That didn’t work. Please try again.'));
    } finally {
      setBusy(null);
    }
  }

  if (error) return <p role="alert">{error}</p>;
  if (!people) return <p>Loading…</p>;
  return (
    <>
      <p>
        You don&rsquo;t see posts, replies or comments from people you block, and they aren&rsquo;t
        told. Block someone from their profile or when you report something they wrote.
      </p>
      {people.length === 0 ? (
        <EmptyState size="inline">You haven&rsquo;t blocked anyone.</EmptyState>
      ) : (
        <ul className="blocked-list">
          {people.map((person) => (
            <li key={person.memberId}>
              <span>{person.displayName}</span>
              <button
                className="btn btn-small btn-ghost"
                type="button"
                disabled={busy === person.memberId}
                onClick={() => {
                  void unblock(person);
                }}
              >
                Unblock
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
