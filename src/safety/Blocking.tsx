import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Ban } from 'lucide-react';
import { useConfirmation } from '../components/Confirmation';
import { blockMember, getBlocked, unblockMember } from './api';
import type { BlockedPerson } from './api';
import './safety.css';

const message = (failure: unknown, fallback: string) =>
  failure instanceof Error ? failure.message : fallback;

/** Block or unblock someone from their profile. */
export function BlockButton({ memberId, name }: { memberId: string; name: string }) {
  const confirm = useConfirmation();
  const [blocked, setBlocked] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    getBlocked()
      .then((people) => {
        if (active) setBlocked(people.some((person) => person.memberId === memberId));
      })
      .catch(() => {
        if (active) setBlocked(false);
      });
    return () => {
      active = false;
    };
  }, [memberId]);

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
      setBlocked(!blocked);
      toast.success(blocked ? `${name} is unblocked.` : `${name} is blocked.`);
    } catch (failure) {
      toast.error(message(failure, 'That didn’t work. Please try again.'));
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
      <Ban size={15} aria-hidden="true" />
      <span>{blocked ? 'Unblock' : 'Block'}</span>
    </button>
  );
}

/** The people you've blocked, for your profile settings. */
export function BlockedPeople() {
  const [people, setPeople] = useState<BlockedPerson[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getBlocked()
      .then((items) => {
        if (active) setPeople(items);
      })
      .catch((failure: unknown) => {
        if (active) setError(message(failure, 'Could not load the people you’ve blocked.'));
      });
    return () => {
      active = false;
    };
  }, []);

  async function unblock(person: BlockedPerson) {
    if (busy) return;
    setBusy(person.memberId);
    try {
      await unblockMember(person.memberId);
      setPeople((current) => current?.filter((item) => item.memberId !== person.memberId) ?? null);
      toast.success(`${person.displayName} is unblocked.`);
    } catch (failure) {
      toast.error(message(failure, 'That didn’t work. Please try again.'));
    } finally {
      setBusy(null);
    }
  }

  if (error) return <p role="alert">{error}</p>;
  if (!people) return <p>Loading…</p>;
  return (
    <>
      <p>
        You don’t see posts, replies or comments from people you block, and they aren’t told. Block
        someone from their profile or when you report something they wrote.
      </p>
      {people.length === 0 ? (
        <p className="profile-hint">You haven’t blocked anyone.</p>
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
