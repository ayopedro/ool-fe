import { useMembership } from '../useMembership';
import { useConfirmation } from '../../components/useConfirmation';
import { toast } from 'sonner';
import { Loading } from '../../components/Loading';
import { Link } from 'react-router-dom';
import { isWorker } from '../../auth/permissions';

/** Anyone can join an open group; any other group takes requests the leader approves. */
export function GroupMembership({
  id,
  access,
  returnTo,
}: {
  id: string;
  access: string;
  returnTo: string;
}) {
  const { user, loading, request, status, setStatus, busy, path, update, progress } = useMembership(
    'groups',
    id,
  );
  const confirm = useConfirmation();
  async function change() {
    if (!status || busy) return;
    if (
      status !== 'none' &&
      !(await confirm({
        message: status === 'member' ? 'Leave this group?' : 'Cancel your join request?',
        confirmLabel: status === 'member' ? 'Leave group' : 'Cancel request',
      }))
    )
      return;
    await update(async () => {
      if (status === 'none') {
        const result = await request<{ status: 'member' | 'pending' }>(path, 'POST');
        setStatus(result.status);
        toast.success(
          result.status === 'member'
            ? 'You joined the group. Welcome!'
            : 'Your request to join was sent.',
        );
        if (result.status === 'member') window.dispatchEvent(new Event('group-membership-changed'));
      } else {
        await request(path, 'DELETE');
        toast.success(status === 'member' ? 'You left the group.' : 'Your request was cancelled.');
        if (status === 'member') window.dispatchEvent(new Event('group-membership-changed'));
        setStatus('none');
      }
    }, 'Could not update membership.');
  }
  if (loading) return <Loading>Checking membership…</Loading>;
  if (!user)
    return (
      <Link className="btn" to="/login" state={{ returnTo }}>
        {access === 'open' ? 'Sign in to join' : 'Sign in to request to join'}
      </Link>
    );
  return (
    <div>
      {progress}
      {status && (
        <>
          <p>
            {status === 'member'
              ? 'You are a member.'
              : status === 'pending'
                ? 'Your request is pending.'
                : ''}
          </p>
          {status === 'member' && user.isSuperAdmin ? (
            <p>The account owner is a member of every group.</p>
          ) : (
            <>
              {status === 'none' && access !== 'open' && (
                <p>Ask to join and the group leader will confirm you.</p>
              )}
              <button
                className="btn"
                type="button"
                disabled={busy}
                onClick={() => {
                  void change();
                }}
              >
                {status === 'member'
                  ? 'Leave group'
                  : status === 'pending'
                    ? 'Cancel request'
                    : access === 'open'
                      ? 'Join group'
                      : 'Request to join'}
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
}

/** Ask to join a department (the leader approves), see a pending request, or cancel it. */
export function DepartmentMembership({ id, returnTo }: { id: string; returnTo: string }) {
  const { user, loading, request, status, setStatus, busy, path, update, progress } = useMembership(
    'departments',
    id,
  );
  const confirm = useConfirmation();
  async function change() {
    if (!status || status === 'member' || busy) return;
    if (
      status === 'pending' &&
      !(await confirm({ message: 'Cancel your request to join?', confirmLabel: 'Cancel request' }))
    )
      return;
    await update(async () => {
      if (status === 'none') {
        await request(path, 'POST');
        setStatus('pending');
        toast.success('Your request was sent to the department leader.');
      } else {
        await request(path, 'DELETE');
        setStatus('none');
        toast.success('Your request was cancelled.');
      }
    }, 'Could not update your request.');
  }
  if (loading) return <Loading>Checking membership…</Loading>;
  if (!user)
    return (
      <Link className="btn" to="/login" state={{ returnTo }}>
        Sign in to ask to join
      </Link>
    );
  return (
    <div>
      {progress}
      {user.isSuperAdmin ? (
        status && <p>The account owner is part of every department.</p>
      ) : (
        <>
          {status === 'member' && <p>You serve in this department.</p>}
          {status === 'pending' && <p>Your request is with the department leader.</p>}
          {status === 'none' && !isWorker(user) && (
            <p>Serve in this department? Ask to join and the leader will confirm you.</p>
          )}
          {status && status !== 'member' && (
            <button
              className="btn"
              type="button"
              disabled={busy}
              onClick={() => {
                void change();
              }}
            >
              {status === 'pending' ? 'Cancel request' : 'Ask to join'}
            </button>
          )}
        </>
      )}
    </div>
  );
}
