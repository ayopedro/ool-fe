import { toast } from 'sonner';
import { Loading } from '../../../common/components/Loading';
import { Switch } from '../../../common/components/Switch';
import { errorMessage } from '../../../common/lib/errors';
import { useMuteNotifications } from '../mutations';
import { useNotificationFellowships, useNotificationPreferences } from '../queries';
import { EmailPreferences } from './EmailPreferences';
import { notificationTypeOptions } from './notificationTypeOptions';
import './NotificationPreferences.css';
import { ErrorState } from '../../../common/components/StateMessage';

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
        Choose what you’re notified about, by type or fellowship. Notifications you already have
        stay put.
      </p>
      {preferencesError && (
        <ErrorState
          title="Preferences could not be loaded"
          size="inline"
          onRetry={!preferences ? retry : undefined}
        >
          {preferencesError}
        </ErrorState>
      )}
      {!preferences && !preferencesError && <Loading>Loading preferences…</Loading>}
      {preferences && (
        <>
          <div className="notifications-options">
            <Switch
              strong
              label="Notifications"
              hint={
                preferences.notificationsOn
                  ? 'Choose what you’re notified about below.'
                  : 'Off: you get no notifications. Your choices below are kept.'
              }
              checked={preferences.notificationsOn}
              disabled={busy}
              onChange={(on) => change({ kind: 'all', on })}
            />
          </div>
          <h3>By type</h3>
          <div className="notifications-options">
            {notificationTypeOptions.map(({ type, label, description }) => (
              <Switch
                key={type}
                label={label}
                hint={description}
                checked={!preferences.mutedTypes.includes(type)}
                disabled={busy || !preferences.notificationsOn}
                onChange={(on) => change({ kind: 'type', type, muted: !on })}
              />
            ))}
          </div>
          <h3>By fellowship</h3>
          {fellowshipError ? (
            <ErrorState title="Fellowships could not be loaded" size="inline" onRetry={retry}>
              {fellowshipError}
            </ErrorState>
          ) : !fellowships ? (
            <Loading>Loading fellowships…</Loading>
          ) : fellowships.length === 0 ? (
            <p>You have no approved fellowships yet.</p>
          ) : (
            <div className="notifications-options">
              {fellowships.map((fellowship) => (
                <Switch
                  key={fellowship.id}
                  label={fellowship.name}
                  checked={!preferences.mutedFellowshipIds.includes(fellowship.id)}
                  disabled={busy || !preferences.notificationsOn}
                  onChange={(on) => change({ kind: 'fellowship', id: fellowship.id, muted: !on })}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
