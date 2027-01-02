import { useAuth } from '../../../common/auth/useAuth';
import { useNavigate, Link } from 'react-router-dom';
import { useState } from 'react';
import {
  newPasswordField,
  PASSWORD_CHANGED_NOTICE,
  PASSWORD_HINT,
} from '../../../common/auth/formSchemas';
import { serverFieldMessage } from '../../../common/auth/formErrors';
import { toast } from 'sonner';
import { errorMessage } from '../../../common/lib/errors';

export function ChangePassword() {
  const { request, clearSession } = useAuth();
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    const parsed = newPasswordField.safeParse(newPassword);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Enter a valid password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('The new passwords do not match.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await request('auth/password/change', 'POST', { currentPassword, newPassword });
      // The API ends every session, including this one.
      clearSession();
      navigate('/login', { replace: true, state: { notice: PASSWORD_CHANGED_NOTICE } });
    } catch (failure) {
      const fieldMessage =
        serverFieldMessage(failure, 'newPassword') ??
        serverFieldMessage(failure, 'currentPassword');
      if (fieldMessage) setError(fieldMessage);
      else toast.error(errorMessage(failure, 'Could not change your password.'));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <p>Changing your password signs you out on every device.</p>
      <form
        className="profile-fields"
        onSubmit={(event) => {
          void submit(event);
        }}
      >
        <label>
          Current password
          <input
            placeholder="Your current password"
            type="password"
            autoComplete="current-password"
            required
            maxLength={1024}
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
          />
        </label>
        <label>
          New password
          <input
            placeholder="At least 8 characters, with a letter and a number"
            type="password"
            autoComplete="new-password"
            required
            maxLength={1024}
            aria-describedby="change-password-hint"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
          />
          <span id="change-password-hint">{PASSWORD_HINT}</span>
        </label>
        <label>
          Confirm new password
          <input
            placeholder="Type it again"
            type="password"
            autoComplete="new-password"
            required
            maxLength={1024}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
        </label>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button className="btn btn-small" type="submit" disabled={busy}>
          {busy ? 'Changing…' : 'Change password'}
        </button>
      </form>
      <Link className="link" to="/forgot-password">
        Forgot your password?
      </Link>
    </>
  );
}
