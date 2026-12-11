import { toast } from 'sonner';
import { Loading } from '../../../common/components/Loading';
import { errorMessage } from '../../../common/lib/errors';
import { useMuteNotifications } from '../mutations';
import { useNotificationFellowships, useNotificationPreferences } from '../queries';
import { EmailPreferences } from './EmailPreferences';
import { notificationTypeOptions } from './notificationTypeOptions';
import './NotificationPreferences.css';

export function NotificationPreferences() {
  const {
    data: preferences,
    error: preferencesError,
    reload: reloadPreferences,
  } = useNotificationPreferences();
  const {
    data: fellowships,
    error: fellowshipError,
    reload: reloadFellowships,
  } = useNotificationFellowships();
  const mute = useMuteNotifications();
  const busy = mute.isPending;

  function retry() {
    reloadPreferences();
    reloadFellowships();
  }

  function change(variables: Parameters<typeof mute.mutate>[0]) {
    if (busy) return;
    mute.mutate(variables, {
      onSuccess: () => toast.success('Notification preferences saved.'),
      onError: (failure) =>
        toast.error(errorMessage(failure, 'Your preference could not be saved.')),
    });
  }

  return (
    <div className="notification-settings">
      <h3>By email</h3>
      <p>Choose what the church emails you. Nothing is sent until you turn it on.</p>
      <EmailPreferences />
      <h3>In Oasis Connect</h3>
      <p>
        Mute future notifications by type or fellowship. Notifications you already have stay put.
      </p>
      {preferencesError && (
        <p className="notifications-error" role="alert">
          {preferencesError}
        </p>
      )}
      {!preferences && !preferencesError && <Loading>Loading preferences…</Loading>}
      {!preferences && preferencesError && (
        <button type="button" onClick={retry}>
          Try again
        </button>
      )}
      {preferences && (
        <>
          <h3>By type</h3>
          <div className="notifications-options">
            {notificationTypeOptions.map(({ type, label, description }) => (
              <label className="notifications-option" key={type}>
                <span>
                  <strong>{label}</strong>
                  <small>{description}</small>
                </span>
                <span className="notifications-checkbox">
                  <input
                    type="checkbox"
                    checked={preferences.mutedTypes.includes(type)}
                    disabled={busy}
                    onChange={(event) =>
                      change({ kind: 'type', type, muted: event.target.checked })
                    }
                  />{' '}
                  Muted
                </span>
              </label>
            ))}
          </div>
          <h3>By fellowship</h3>
          {fellowshipError ? (
            <div>
              <p className="notifications-error" role="alert">
                {fellowshipError}
              </p>
              <button type="button" onClick={retry}>
                Try again
              </button>
            </div>
          ) : !fellowships ? (
            <Loading>Loading fellowships…</Loading>
          ) : fellowships.length === 0 ? (
            <p>You have no approved fellowships yet.</p>
          ) : (
            <div className="notifications-options">
              {fellowships.map((fellowship) => (
                <label className="notifications-option" key={fellowship.id}>
                  <span>
                    <strong>{fellowship.name}</strong>
                  </span>
                  <span className="notifications-checkbox">
                    <input
                      type="checkbox"
                      checked={preferences.mutedFellowshipIds.includes(fellowship.id)}
                      disabled={busy}
                      onChange={(event) =>
                        change({
                          kind: 'fellowship',
                          id: fellowship.id,
                          muted: event.target.checked,
                        })
                      }
                    />{' '}
                    Muted
                  </span>
                </label>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
