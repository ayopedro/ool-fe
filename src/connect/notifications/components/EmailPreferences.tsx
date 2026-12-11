import { toast } from 'sonner';
import { Loading } from '../../../common/components/Loading';
import { errorMessage } from '../../../common/lib/errors';
import { scheduleLabel } from '../../../common/notifications/api/emails';
import { useSaveEmailPreferences } from '../mutations';
import { useEmailPreferences } from '../queries';

/** The weekly summary and event reminder emails: both off until the member turns them on. */
export function EmailPreferences() {
  const { data: preferences, error } = useEmailPreferences();
  const save = useSaveEmailPreferences();
  const busy = save.isPending;

  function change(changes: Parameters<typeof save.mutate>[0]) {
    if (busy) return;
    save.mutate(changes, {
      onSuccess: () => toast.success('Email settings saved.'),
      onError: (failure) =>
        toast.error(errorMessage(failure, 'Your email settings could not be saved.')),
    });
  }

  if (error)
    return (
      <p className="notifications-error" role="alert">
        {error}
      </p>
    );
  if (!preferences) return <Loading>Loading email settings…</Loading>;
  const options = [
    {
      key: 'weeklySummary' as const,
      label: 'Weekly summary',
      description: preferences.summaryEnabled
        ? `${scheduleLabel(preferences.summaryDay, preferences.summaryTime)}: your week’s events and rota duties, and new announcements.`
        : 'Paused by the church for now.',
      on: preferences.weeklySummary,
    },
    {
      key: 'eventReminders' as const,
      label: 'Event reminders',
      description: preferences.remindersEnabled
        ? 'The day before an event (the evening before for all-day ones), with a file to add it to your calendar.'
        : 'Paused by the church for now.',
      on: preferences.eventReminders,
    },
  ];
  return (
    <div className="notifications-options">
      {options.map((option) => (
        <label className="notifications-option" key={option.key}>
          <span>
            <strong>{option.label}</strong>
            <small>{option.description}</small>
          </span>
          <span className="notifications-checkbox">
            <input
              type="checkbox"
              checked={option.on}
              disabled={busy}
              onChange={(event) => change({ [option.key]: event.target.checked })}
            />{' '}
            Email me
          </span>
        </label>
      ))}
    </div>
  );
}
