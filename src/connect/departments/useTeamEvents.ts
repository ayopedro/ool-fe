import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../../common/auth/useAuth';
import { useConfirmation } from '../../common/components/useConfirmation';
import type { CommunityEvent } from '../../common/content/community';
import { emptyWhen, resolveWhen, whenLabel, type When } from '../../common/content/eventSpan';
import { eventStart } from '../../common/content/eventStart';
import { noRepeat, repeatBody, type RepeatSettings } from '../../common/calendar/repeat';
import { useLoad } from '../../common/hooks/useLoad';
import { errorMessage } from '../../common/lib/errors';

const TIMEZONE = 'Europe/London';

const emptyForm = {
  title: '',
  location: '',
  description: '',
  sendReminder: true,
  showOnWebsite: false,
  isCsr: false,
};

export type TeamEventForm = typeof emptyForm;

const byNextDate = (a: CommunityEvent, b: CommunityEvent) =>
  (a.nextDate ?? a.date).localeCompare(b.nextDate ?? b.date);

/** A department's or group's events, and adding and deleting them. */
export function useTeamEvents(
  kind: 'departments' | 'groups',
  id: string,
  setAdding: (adding: boolean) => void,
) {
  const { request } = useAuth();
  const confirm = useConfirmation();
  const base = `${kind}/${encodeURIComponent(id)}/events`;
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [repeat, setRepeat] = useState<RepeatSettings>(noRepeat);
  const [when, setWhen] = useState<When>(emptyWhen);

  // If events can't load, treat it as none.
  const loaded = useLoad(
    ['team-events', base],
    () => request<CommunityEvent[]>(base),
    'Could not load events.',
  );
  const events = loaded.error ? [] : loaded.data;
  const setEvents = loaded.setData;

  async function add(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const resolved = resolveWhen(when, Boolean(repeat.repeat));
    if (!form.title.trim()) {
      toast.error('Add a title.');
      return;
    }
    if ('error' in resolved) {
      toast.error(resolved.error);
      return;
    }
    const { date, startTime } = resolved;
    setBusy(true);
    try {
      const created = await request<CommunityEvent>(base, 'POST', {
        title: form.title.trim(),
        date,
        times: whenLabel(resolved),
        startsAt: startTime ? eventStart(date, startTime, TIMEZONE) : null,
        startTimezone: startTime ? TIMEZONE : null,
        endDate: resolved.endDate,
        location: form.location.trim() || null,
        description: form.description.trim() || null,
        sendReminder: form.sendReminder && !repeat.repeat,
        showOnWebsite: form.showOnWebsite,
        isCsr: form.showOnWebsite && form.isCsr,
        durationMinutes: resolved.durationMinutes,
        ...repeatBody(repeat),
      });
      setEvents((current) => [...(current ?? []), created].sort(byNextDate));
      setForm(emptyForm);
      setWhen(emptyWhen);
      setRepeat(noRepeat);
      setAdding(false);
      toast.success(
        form.showOnWebsite
          ? 'Event added and shared on the church website.'
          : repeat.repeat
            ? 'Event added. It shows on members’ calendars every time it happens.'
            : form.sendReminder
              ? `Event added. Members will be reminded ${startTime ? 'the day' : 'the evening'} before.`
              : 'Event added.',
      );
    } catch (failure) {
      toast.error(errorMessage(failure, 'The event could not be added.'));
    } finally {
      setBusy(false);
    }
  }

  async function remove(item: CommunityEvent) {
    if (
      busy ||
      !(await confirm({
        message: item.repeat
          ? `Delete “${item.title}” and every date it repeats on?`
          : `Delete “${item.title}”?`,
        confirmLabel: 'Delete event',
      }))
    )
      return;
    setBusy(true);
    try {
      await request(`${base}/${encodeURIComponent(item.id)}`, 'DELETE');
      setEvents((current) => current?.filter((entry) => entry.id !== item.id));
      toast.success('Event deleted.');
    } catch (failure) {
      toast.error(errorMessage(failure, 'The event could not be deleted.'));
    } finally {
      setBusy(false);
    }
  }

  // Closing keeps what was typed, but not the repeat settings.
  function closeForm() {
    if (!busy) {
      setAdding(false);
      setRepeat(noRepeat);
    }
  }

  return {
    kind,
    events,
    busy,
    form,
    setForm,
    when,
    setWhen,
    repeat,
    setRepeat,
    add,
    remove,
    closeForm,
  };
}

export type TeamEvents = ReturnType<typeof useTeamEvents>;
