import { useState } from 'react';
import { toast } from 'sonner';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  applyServerErrors,
  formErrorMessage,
  serverFieldMessage,
} from '../../common/auth/formErrors';
import { useAuth } from '../../common/auth/useAuth';
import type { Announcement, CommunityEvent } from '../../common/content/community';
import {
  isEventLevel,
  resolveWhen,
  whenLabel,
  type EventLevel,
  type When,
} from '../../common/content/eventSpan';
import { AmbiguousEventStart, eventStart } from '../../common/content/eventStart';
import type { Entry } from '../../common/content/schema';
import { schema, type EventForm } from '../../common/calendar/eventForm';
import {
  noRepeat,
  occursOn,
  repeatBody,
  type Repeat,
  type RepeatSettings,
} from '../../common/calendar/repeat';
import { FIELDS, formValues, initialWhen, initialShownAs } from './eventEditorState';

/**
 * The state of the event editor, filled from the event being edited (or empty for a new one),
 * and `save`, which sends it and reports server errors against the right fields.
 */
export function useEventEditor({
  entry,
  events,
  canPublish,
  onSaved,
}: {
  entry: Entry | 'new';
  events: Entry[];
  canPublish: boolean;
  onSaved: (result: { created: boolean; announcement: boolean }) => void;
}) {
  const { request } = useAuth();
  const form = useForm<EventForm>({
    resolver: zodResolver(schema),
    defaultValues: formValues(entry),
  });
  const image = useWatch({ control: form.control, name: 'image' });
  const existing = entry === 'new' ? null : entry;
  const [createAnnouncement, setCreateAnnouncement] = useState(false);
  const [sendReminder, setSendReminder] = useState(existing?.sendReminder !== 'no');
  const [isCsr, setIsCsr] = useState(existing?.isCsr === 'yes');
  const [repeat, setRepeat] = useState<RepeatSettings>(
    existing
      ? {
          repeat: (existing.repeat || '') as Repeat,
          repeatUntil: existing.repeatUntil || '',
          skipDates: existing.skipDates ? existing.skipDates.split(',') : [],
        }
      : noRepeat,
  );
  // When it starts and ends (UK time unless the event used another zone). Times are optional.
  const [when, setWhen] = useState<When>(() => initialWhen(entry));
  const [level, setLevel] = useState<EventLevel>(
    existing && isEventLevel(existing.level) ? existing.level : 'PARISH',
  );
  // How the time reads on the website; empty means "work it out from the start and end".
  const [shownAs, setShownAs] = useState(() => initialShownAs(entry));
  const [replaces, setReplaces] = useState(existing?.replacesEventId || '');
  const [startTimezone] = useState(existing?.startTimezone || 'Europe/London');
  const [ambiguity, setAmbiguity] = useState<{ earlier: string; later: string } | null>(null);
  const [occurrence, setOccurrence] = useState<'' | 'earlier' | 'later'>('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const date = when.startDate;

  // Regular church events (like the Sunday service) that happen on the chosen date.
  const regulars = (day: string) =>
    events.filter(
      (item) => item.repeat && !item.hostName && item.id !== existing?.id && occursOn(item, day),
    );
  const candidates = date && !repeat.repeat ? regulars(date) : [];

  function changeWhen(next: When) {
    setAmbiguity(null);
    setOccurrence('');
    // A special event on a service day usually takes the service's place.
    if (next.startDate !== date) setReplaces(regulars(next.startDate)[0]?.id ?? '');
    setWhen(next);
  }

  async function save(values: EventForm) {
    if (busy) return;
    const resolved = resolveWhen(when, Boolean(repeat.repeat));
    if ('error' in resolved) {
      setError(resolved.error);
      return;
    }
    const { startTime } = resolved;
    if (startTime && ambiguity && !occurrence) {
      setError('The clocks go back that night: choose which occurrence of that time you mean.');
      return;
    }
    setBusy(true);
    setError(null);
    const body = {
      title: values.title.trim(),
      date,
      times: shownAs.trim() || whenLabel(resolved),
      location: values.location.trim() || null,
      description: values.description.trim() || null,
      imageUrl: values.image.trim() || null,
      imageAlt: values.imageAlt.trim() || null,
      calendarUrl: values.calendarUrl.trim() || null,
      registrationUrl: values.registrationUrl.trim() || null,
      sendReminder: sendReminder && !repeat.repeat,
      isCsr,
      ...repeatBody(repeat),
      durationMinutes: resolved.durationMinutes,
      endDate: resolved.endDate,
      level,
      replacesEventId:
        !repeat.repeat && candidates.some((item) => item.id === replaces) ? replaces : null,
    };
    try {
      const start = startTime
        ? {
            startsAt: eventStart(date, startTime, startTimezone, occurrence || undefined),
            startTimezone,
          }
        : { startsAt: null, startTimezone: null };
      if (existing) {
        await request(`events/${encodeURIComponent(existing.id)}`, 'PATCH', { ...body, ...start });
        toast.success('Event updated.');
        onSaved({ created: false, announcement: false });
        return;
      }
      const result = await request<{ event: CommunityEvent; announcement: Announcement | null }>(
        'events',
        'POST',
        { ...body, ...start, createAnnouncement },
      );
      toast.success(
        result.announcement
          ? 'Event created. Its announcement is ready to review in Drafts.'
          : canPublish
            ? 'Event created.'
            : 'Event submitted for approval.',
      );
      onSaved({ created: true, announcement: Boolean(result.announcement) });
    } catch (failure) {
      const setFieldError = form.setError;
      applyServerErrors(
        failure,
        ['title', 'location', 'description', 'imageAlt', 'calendarUrl', 'registrationUrl'],
        setFieldError,
      );
      const imageError = serverFieldMessage(failure, 'imageUrl');
      if (imageError) setFieldError('image', { type: 'server', message: imageError });
      const message = formErrorMessage(failure, 'Could not save the event.', FIELDS);
      if (failure instanceof AmbiguousEventStart) {
        setAmbiguity({ earlier: failure.earlierOffset, later: failure.laterOffset });
        setError(message);
      } else toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  return {
    form,
    image,
    schedule: {
      when,
      changeWhen,
      date,
      startTimezone,
      level,
      setLevel,
      ambiguity,
      occurrence,
      setOccurrence,
      shownAs,
      setShownAs,
      repeat,
      setRepeat,
      candidates,
      replaces,
      setReplaces,
      sendReminder,
      setSendReminder,
      isCsr,
      setIsCsr,
    },
    createAnnouncement,
    setCreateAnnouncement,
    busy,
    error,
    save: form.handleSubmit(save),
  };
}

export type EventSchedule = ReturnType<typeof useEventEditor>['schedule'];
