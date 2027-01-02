import { useAuth } from '../../../common/auth/useAuth';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { toast } from 'sonner';
import { errorMessage } from '../../../common/lib/errors';

export function DeleteAccount() {
  const { request, clearSession } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy || typed.trim().toUpperCase() !== 'DELETE') return;
    setBusy(true);
    try {
      await request('members/me', 'DELETE', { password: password || undefined });
      clearSession();
      navigate('/', { replace: true });
      toast.success('Your account has been deleted.');
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not delete your account.'));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="profile-fields" onSubmit={submit}>
      <p role="note">
        <strong>This is a destructive action and cannot be undone.</strong> Your account, personal
        details, memberships and notifications are permanently removed and you will be signed out
        everywhere. Anything you posted stays, shown as a deactivated account. Leaders and admins
        must hand over their role first.
      </p>
      <label>
        Password <span>(if you sign in with one)</span>
        <input
          placeholder="Your password"
          type="password"
          autoComplete="current-password"
          maxLength={1024}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>
      <label>
        Type DELETE to confirm
        <input
          placeholder="DELETE"
          value={typed}
          autoComplete="off"
          onChange={(event) => setTyped(event.target.value)}
        />
      </label>
      <button
        className="btn btn-small"
        type="submit"
        disabled={busy || typed.trim().toUpperCase() !== 'DELETE'}
      >
        {busy ? 'Deleting…' : 'Delete my account'}
      </button>
    </form>
  );
}
