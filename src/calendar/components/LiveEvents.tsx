import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ImageUpload } from '../../components/ImageUpload';
import { Loading } from '../../components/Loading';
import { toast } from 'sonner';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/useAuth';
import { hasAdminScope } from '../../auth/permissions';
import { canSeeAdminLink } from '../../auth/navigationAccess';
import { useContent } from '../../content/ContentContext';
import type { Announcement, CommunityEvent } from '../../content/community';
import { formatEventDate } from '../../content/events';
import { AmbiguousEventStart, eventStart } from '../../content/eventStart';
import {
  EVENT_LEVELS,
  LEVEL_LABELS,
  emptyWhen,
  isEventLevel,
  resolveWhen,
  spanLabel,
  whenLabel,
  type EventLevel,
  type When,
} from '../../content/eventSpan';
import { EventWhenFields } from './EventWhenFields';
import { whenFromEvent } from '../../content/eventWhen';
import type { Entry } from '../../content/schema';
import { applyServerErrors, formErrorMessage, serverFieldMessage } from '../../auth/formErrors';
import { FormError } from '../../components/FormError';
import { Modal } from '../../components/Modal';
import { RepeatFields } from './RepeatFields';
import { RowActions } from '../../components/RowActions';
import { Check, ExternalLink, Pencil, Send, Undo2 } from 'lucide-react';
import '../../groups/pages/Groups.css';
import './LiveEvents.css';
import {
  noRepeat,
  occursOn,
  repeatBody,
  repeatLabel,
  type Repeat,
  type RepeatSettings,
} from '../repeat';
import { errorMessage } from '../../lib/errors';

type EventView = 'upcoming' | 'past' | 'all';
const VIEWS: { value: EventView; label: string }[] = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
  { value: 'all', label: 'All' },
];
const localToday = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
/** Over: a one-off event after its last day, or a repeating one with no more dates. */
const isPast = (item: Entry, today: string) =>
  item.repeat ? !item.nextDate : (item.endDate || item.date) < today;

const empty = {
  title: '',
  location: '',
  description: '',
  image: '',
  imageAlt: '',
  calendarUrl: '',
  registrationUrl: '',
};
const optionalUrl = z
  .string()
  .max(2048)
  .refine((value) => {
    if (!value) return true;
    try {
      return ['http:', 'https:'].includes(new URL(value).protocol);
    } catch {
      return false;
    }
  }, 'Enter a link beginning with http:// or https://.');
const schema = z.object({
  title: z.string().trim().min(1, 'Enter a title.').max(200),
  location: z.string().max(500),
  description: z.string().max(5000),
  image: optionalUrl,
  imageAlt: z.string().max(500),
  calendarUrl: optionalUrl,
  registrationUrl: optionalUrl,
});
type EventForm = z.infer<typeof schema>;
type PendingEvent = {
  id: string;
  title: string;
  date: string;
  times: string;
  status: 'DRAFT' | 'PENDING_APPROVAL';
};

export function LiveEvents() {
  const { user, loading, request } = useAuth();
  const {
    content: { events },
    eventsStatus,
    retryCommunity,
  } = useContent();
  const [editing, setEditing] = useState<Entry | 'new' | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    setError: setFieldError,
    formState: { errors },
  } = useForm<EventForm>({ resolver: zodResolver(schema), defaultValues: empty });
  const image = useWatch({ control, name: 'image' });
  const [createAnnouncement, setCreateAnnouncement] = useState(false);
  const [sendReminder, setSendReminder] = useState(true);
  const [isCsr, setIsCsr] = useState(false);
  const [repeat, setRepeat] = useState<RepeatSettings>(noRepeat);
  // When it starts and ends (UK time unless the event used another zone). Times are optional.
  const [when, setWhen] = useState<When>(emptyWhen);
  const date = when.startDate;
  const [level, setLevel] = useState<EventLevel>('PARISH');
  // How the time reads on the website; empty means "work it out from the start and end".
  const [shownAs, setShownAs] = useState('');
  const [replaces, setReplaces] = useState('');
  const editingId = editing && editing !== 'new' ? editing.id : null;
  // Regular church events (like the Sunday service) that happen on the chosen date.
  const regulars = (day: string) =>
    events.filter(
      (item) => item.repeat && !item.hostName && item.id !== editingId && occursOn(item, day),
    );
  const candidates = date && !repeat.repeat ? regulars(date) : [];
  const [startTimezone, setStartTimezone] = useState('Europe/London');
  const [ambiguity, setAmbiguity] = useState<{ earlier: string; later: string } | null>(null);
  const [occurrence, setOccurrence] = useState<'' | 'earlier' | 'later'>('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const canWrite = hasAdminScope(user, 'events:write');
  const canAnnounce = hasAdminScope(user, 'announcements:write');
  const canPublish = hasAdminScope(user, 'content:publish');
  const [view, setView] = useState<EventView>('upcoming');
  const today = localToday();
  const counts = {
    upcoming: events.filter((item) => !isPast(item, today)).length,
    past: events.filter((item) => isPast(item, today)).length,
    all: events.length,
  };
  // Upcoming soonest first; past most recent first.
  const shown = events
    .filter((item) => view === 'all' || isPast(item, today) === (view === 'past'))
    .sort((a, b) =>
      view === 'past'
        ? (b.endDate || b.date).localeCompare(a.endDate || a.date)
        : (a.repeat ? a.nextDate || a.date : a.date).localeCompare(
            b.repeat ? b.nextDate || b.date : b.date,
          ),
    );

  // Events waiting for approval; a failed load just leaves the list empty.
  const pendingQuery = useQuery({
    queryKey: ['events', 'pending', user?.id],
    enabled: canWrite || canPublish,
    queryFn: () =>
      request<PendingEvent[]>('events/pending', 'GET').then((items) =>
        Array.isArray(items) ? items : [],
      ),
  });
  const pending = pendingQuery.isError ? [] : (pendingQuery.data ?? []);
  const loadPending = () => pendingQuery.refetch();

  async function move(
    item: PendingEvent,
    action: 'publish' | 'submit' | 'reject',
    success: string,
  ) {
    if (busy) return;
    setBusy(true);
    try {
      await request(`events/${encodeURIComponent(item.id)}/${action}`, 'POST');
      toast.success(success);
      await loadPending();
      retryCommunity();
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not update the event.'));
    } finally {
      setBusy(false);
    }
  }

  function edit(entry: Entry | 'new') {
    setEditing(entry);
    reset(
      entry === 'new'
        ? empty
        : {
            title: entry.title,
            location: entry.location,
            description: entry.description,
            image: entry.image,
            imageAlt: entry.imageAlt,
            calendarUrl: entry.calendarUrl,
            registrationUrl: entry.registrationUrl,
          },
    );
    setCreateAnnouncement(false);
    setSendReminder(entry === 'new' || entry.sendReminder !== 'no');
    setIsCsr(entry !== 'new' && entry.isCsr === 'yes');
    setRepeat(
      entry === 'new'
        ? noRepeat
        : {
            repeat: (entry.repeat || '') as Repeat,
            repeatUntil: entry.repeatUntil || '',
            skipDates: entry.skipDates ? entry.skipDates.split(',') : [],
          },
    );
    setLevel(entry !== 'new' && isEventLevel(entry.level) ? entry.level : 'PARISH');
    setReplaces(entry === 'new' ? '' : entry.replacesEventId || '');
    setAmbiguity(null);
    setOccurrence('');
    setError(null);
    setStartTimezone(
      entry !== 'new' && entry.startTimezone ? entry.startTimezone : 'Europe/London',
    );
    const loaded =
      entry === 'new' ? emptyWhen : whenFromEvent({ ...entry, date: entry.date ?? '' });
    setWhen(loaded);
    const resolved = resolveWhen(loaded, Boolean(entry !== 'new' && entry.repeat));
    const worked = 'error' in resolved ? '' : whenLabel(resolved);
    setShownAs(entry !== 'new' && entry.times && entry.times !== worked ? entry.times : '');
    setNotice(null);
  }

  async function save(values: EventForm) {
    if (!editing || busy) return;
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
    const times = shownAs.trim() || whenLabel(resolved);
    setBusy(true);
    setError(null);
    const body = {
      title: values.title.trim(),
      date,
      times,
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
      if (editing === 'new') {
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
        void loadPending();
        setNotice(result.announcement ? 'announcement' : null);
      } else {
        await request(`events/${encodeURIComponent(editing.id)}`, 'PATCH', { ...body, ...start });
        toast.success('Event updated.');
      }
      setEditing(null);
      retryCommunity();
    } catch (failure) {
      if (failure instanceof AmbiguousEventStart)
        setAmbiguity({ earlier: failure.earlierOffset, later: failure.laterOffset });
      applyServerErrors(
        failure,
        ['title', 'location', 'description', 'imageAlt', 'calendarUrl', 'registrationUrl'],
        setFieldError,
      );
      const imageError = serverFieldMessage(failure, 'imageUrl');
      if (imageError) setFieldError('image', { type: 'server', message: imageError });
      if (failure instanceof AmbiguousEventStart)
        setError(
          formErrorMessage(failure, 'Could not save the event.', [
            'title',
            'date',
            'times',
            'location',
            'description',
            'imageUrl',
            'imageAlt',
            'calendarUrl',
            'registrationUrl',
          ]),
        );
      else
        toast.error(
          formErrorMessage(failure, 'Could not save the event.', [
            'title',
            'date',
            'times',
            'location',
            'description',
            'imageUrl',
            'imageAlt',
            'calendarUrl',
            'registrationUrl',
          ]),
        );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <p className="admin-overline">CONTENT</p>
          <h1>Events</h1>
          <p>Gatherings for the church community.</p>
        </div>
        {canWrite && (
          <button
            className="admin-outline-button admin-add-event"
            type="button"
            onClick={() => edit('new')}
          >
            Add event
          </button>
        )}
      </div>
      {!canWrite && !canPublish && (
        <p className="admin-access-notice">
          You need event management access to create or edit events.
        </p>
      )}
      {notice && canSeeAdminLink('/admin/announcements', loading ? null : user) && (
        <p>
          <Link className="link" to="/admin/announcements">
            Review announcement drafts
          </Link>
        </p>
      )}
      {canWrite && editing && (
        <Modal
          open
          size="large"
          title={editing === 'new' ? 'New event' : 'Edit event'}
          onClose={() => {
            if (!busy) setEditing(null);
          }}
        >
          <form className="cms-editor admin-modal-form" onSubmit={handleSubmit(save)} noValidate>
            <label>
              Title
              <input
                {...register('title')}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? 'event-title-error' : undefined}
                required
                maxLength={200}
              />
              <FormError id="event-title-error" message={errors.title?.message} />
            </label>
            <EventWhenFields
              idPrefix="event"
              value={when}
              repeating={Boolean(repeat.repeat)}
              timezone={startTimezone}
              onChange={(next) => {
                setAmbiguity(null);
                setOccurrence('');
                // A special event on a service day usually takes the service's place.
                if (next.startDate !== date) setReplaces(regulars(next.startDate)[0]?.id ?? '');
                setWhen(next);
              }}
            />
            <label>
              Level
              <select
                value={level}
                onChange={(e) => {
                  if (isEventLevel(e.target.value)) setLevel(e.target.value);
                }}
              >
                {EVENT_LEVELS.map((item) => (
                  <option key={item} value={item}>
                    {LEVEL_LABELS[item]}
                    {item === 'PARISH' ? ' (our own)' : ''}
                  </option>
                ))}
              </select>
              <span className="small">
                Whose programme it is. Anything other than Parish is labelled on the website, e.g. a
                national convention.
              </span>
            </label>
            {ambiguity && (
              <label>
                Which occurrence?
                <select
                  required
                  value={occurrence}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === '' || value === 'earlier' || value === 'later')
                      setOccurrence(value);
                  }}
                >
                  <option value="">The clocks go back that night: choose one</option>
                  <option value="earlier">First time round (UTC{ambiguity.earlier})</option>
                  <option value="later">Second time round (UTC{ambiguity.later})</option>
                </select>
              </label>
            )}
            <label>
              Time as shown (optional)
              <input
                value={shownAs}
                maxLength={200}
                placeholder={(() => {
                  const resolved = resolveWhen(when, Boolean(repeat.repeat));
                  return 'error' in resolved ? 'e.g. 9am & 11am' : whenLabel(resolved);
                })()}
                onChange={(e) => setShownAs(e.target.value)}
              />
              <span className="small">
                Leave empty to show it from the start and end. Fill it in for something like two
                sittings.
              </span>
            </label>
            <RepeatFields idPrefix="event" date={date} value={repeat} onChange={setRepeat} />
            {candidates.length > 0 && (
              <label>
                Replaces a regular event?
                <select
                  value={candidates.some((item) => item.id === replaces) ? replaces : ''}
                  onChange={(e) => setReplaces(e.target.value)}
                >
                  {candidates.map((item) => (
                    <option key={item.id} value={item.id}>
                      Yes, instead of the usual {item.title}
                    </option>
                  ))}
                  <option value="">
                    No, it’s in addition to{' '}
                    {candidates.length === 1 ? `the ${candidates[0].title}` : 'the regular events'}
                  </option>
                </select>
                <span className="small">
                  Replaced events are left off the calendar that day, for example a special service
                  instead of the usual Sunday service.
                </span>
              </label>
            )}
            {!repeat.repeat && (
              <label className="cms-checkbox">
                <input
                  type="checkbox"
                  checked={sendReminder}
                  onChange={(e) => setSendReminder(e.target.checked)}
                />{' '}
                Send a reminder the day before
                {when.startTime ? '' : ' (the evening before, without a start time)'}
              </label>
            )}
            <label className="cms-checkbox">
              <input type="checkbox" checked={isCsr} onChange={(e) => setIsCsr(e.target.checked)} />{' '}
              Christian social responsibility (CSR) event, also shown on the CSR page
            </label>
            <label>
              Location (optional)
              <input
                {...register('location')}
                aria-invalid={Boolean(errors.location)}
                aria-describedby={errors.location ? 'event-location-error' : undefined}
                maxLength={500}
              />
              <FormError id="event-location-error" message={errors.location?.message} />
            </label>
            <label>
              Details (optional)
              <textarea
                {...register('description')}
                aria-invalid={Boolean(errors.description)}
                aria-describedby={errors.description ? 'event-description-error' : undefined}
                maxLength={5000}
              />
              <FormError id="event-description-error" message={errors.description?.message} />
            </label>
            <div>
              <ImageUpload
                label="Event picture (optional)"
                folder="events"
                value={image ?? ''}
                disabled={busy}
                hint="Shown on the event page, the calendar and the feed’s Coming up list."
                onChange={(url) =>
                  setValue('image', url, { shouldDirty: true, shouldValidate: true })
                }
              />
              <FormError id="event-image-error" message={errors.image?.message} />
            </div>
            <label>
              Image description (optional)
              <input
                {...register('imageAlt')}
                aria-invalid={Boolean(errors.imageAlt)}
                aria-describedby={errors.imageAlt ? 'event-alt-error' : undefined}
                maxLength={500}
              />
              <FormError id="event-alt-error" message={errors.imageAlt?.message} />
            </label>
            <label>
              Calendar link (optional)
              <input
                {...register('calendarUrl')}
                aria-invalid={Boolean(errors.calendarUrl)}
                aria-describedby={errors.calendarUrl ? 'event-calendar-error' : undefined}
                type="url"
                pattern="https?://.+"
                maxLength={2048}
              />
              <FormError id="event-calendar-error" message={errors.calendarUrl?.message} />
            </label>
            <label>
              Registration link (optional)
              <input
                {...register('registrationUrl')}
                aria-invalid={Boolean(errors.registrationUrl)}
                aria-describedby={errors.registrationUrl ? 'event-registration-error' : undefined}
                type="url"
                pattern="https?://.+"
                maxLength={2048}
              />
              <FormError id="event-registration-error" message={errors.registrationUrl?.message} />
            </label>
            {editing === 'new' && canAnnounce && (
              <label className="cms-checkbox">
                <input
                  type="checkbox"
                  checked={createAnnouncement}
                  onChange={(e) => setCreateAnnouncement(e.target.checked)}
                />{' '}
                Create an announcement draft for review
              </label>
            )}
            {editing === 'new' && !canAnnounce && (
              <p className="small">
                Announcement management access is required to create a draft with this event.
              </p>
            )}
            {error && (
              <p role="alert" className="error">
                {error}
              </p>
            )}
            <div className="cms-actions">
              <button className="btn btn-small" disabled={busy} type="submit">
                {busy ? 'Saving…' : 'Save event'}
              </button>
              <button
                className="btn btn-ghost btn-small"
                disabled={busy}
                type="button"
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}
      {(canWrite || canPublish) && pending.length > 0 && (
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h2>Awaiting approval</h2>
              <p>These events are not visible until published.</p>
            </div>
          </div>
          <div
            className="admin-table-scroll"
            tabIndex={0}
            role="region"
            aria-label="Events awaiting approval"
          >
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Event</th>
                  <th scope="col">Date</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="row-actions-cell">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {pending.map((item) => (
                  <tr key={item.id}>
                    <th scope="row">{item.title}</th>
                    <td>{spanLabel(item.date)}</td>
                    <td>{item.status === 'PENDING_APPROVAL' ? 'Pending approval' : 'Draft'}</td>
                    <td className="row-actions-cell">
                      <RowActions
                        label={item.title}
                        disabled={busy}
                        actions={[
                          {
                            label: item.status === 'PENDING_APPROVAL' ? 'Approve' : 'Publish',
                            icon: Check,
                            hidden: !canPublish,
                            onSelect: () => {
                              void move(item, 'publish', 'Event published.');
                            },
                          },
                          {
                            label: 'Reject',
                            icon: Undo2,
                            hidden: !(canPublish && item.status === 'PENDING_APPROVAL'),
                            onSelect: () => {
                              void move(item, 'reject', 'Event sent back to draft.');
                            },
                          },
                          {
                            label: 'Submit for approval',
                            icon: Send,
                            hidden: !(!canPublish && item.status === 'DRAFT'),
                            onSelect: () => {
                              void move(item, 'submit', 'Submitted for approval.');
                            },
                          },
                        ]}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <h2>Events directory</h2>
            <p>Events are visible to everyone.</p>
          </div>
          <div
            className="directory-filters admin-events-view"
            role="group"
            aria-label="Show events"
          >
            {VIEWS.map((item) => (
              <button
                key={item.value}
                type="button"
                aria-pressed={view === item.value}
                onClick={() => setView(item.value)}
              >
                {item.label}
                <span className="admin-events-count">{counts[item.value]}</span>
              </button>
            ))}
          </div>
        </div>
        {eventsStatus === 'loading' ? (
          <Loading className="admin-empty">Loading events…</Loading>
        ) : eventsStatus === 'error' ? (
          <p className="admin-empty" role="alert">
            Could not load events.{' '}
            <button className="admin-outline-button" type="button" onClick={retryCommunity}>
              Try again
            </button>
          </p>
        ) : events.length === 0 ? (
          <p className="admin-empty">No events yet.</p>
        ) : shown.length === 0 ? (
          <p className="admin-empty">
            {view === 'past'
              ? 'No past events.'
              : 'Nothing coming up. Add an event, or look at past ones.'}
          </p>
        ) : (
          <div className="admin-table-scroll" tabIndex={0} role="region" aria-label="Events table">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Event</th>
                  <th scope="col">Date</th>
                  <th scope="col">Time</th>
                  <th scope="col" className="row-actions-cell">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {shown.map((item) => (
                  <tr key={item.id}>
                    <th scope="row">
                      {item.title}
                      {item.hostName && (
                        <small className="admin-event-host"> · {item.hostName}</small>
                      )}
                      {item.replacesTitle && (
                        <small className="admin-event-host">
                          {' '}
                          · instead of {item.replacesTitle}
                        </small>
                      )}
                    </th>
                    <td>
                      {item.repeat ? (
                        <>
                          {repeatLabel(item.repeat, item.date)}
                          {item.nextDate ? (
                            <small className="admin-event-host">
                              {' '}
                              · next {formatEventDate(item.nextDate)}
                            </small>
                          ) : (
                            <small className="admin-event-host"> · ended</small>
                          )}
                        </>
                      ) : (
                        spanLabel(item.date, item.endDate)
                      )}
                      {item.level && item.level !== 'PARISH' && (
                        <small className="admin-event-host">
                          {' '}
                          · {LEVEL_LABELS[item.level as EventLevel] ?? item.level}
                        </small>
                      )}
                    </td>
                    <td>{item.times}</td>{' '}
                    <td className="row-actions-cell">
                      <RowActions
                        label={item.title}
                        disabled={busy}
                        actions={[
                          {
                            label: 'Edit',
                            icon: Pencil,
                            hidden: !canWrite,
                            onSelect: () => edit(item),
                          },
                          {
                            label: 'View on website',
                            icon: ExternalLink,
                            to: `/events/${encodeURIComponent(item.id)}`,
                          },
                        ]}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
