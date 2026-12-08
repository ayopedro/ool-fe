import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import { BellRing, Clock, Globe, MapPin, Repeat as RepeatIcon, Trash2 } from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { useConfirmation } from '../components/Confirmation';
import { Modal } from '../components/Modal';
import type { CommunityEvent } from '../content/community';
import { formatEventDate } from '../content/events';
import { emptyWhen, resolveWhen, spanLabel, whenLabel, type When } from '../content/eventSpan';
import { EventWhenFields } from '../calendar/EventWhenFields';
import { eventStart } from '../content/eventStart';
import { RepeatFields } from '../calendar/RepeatFields';
import { noRepeat, repeatBody, repeatLabel, type RepeatSettings } from '../calendar/repeat';
import './DepartmentEvents.css';

const TIMEZONE = 'Europe/London';

const emptyForm = {
  title: '',
  location: '',
  description: '',
  sendReminder: true,
  showOnWebsite: false,
  isCsr: false,
};

/**
 * A department's or group's upcoming events, including regular meetings that repeat.
 * Leaders and admins who manage it can add and remove them.
 */
export function DepartmentEvents({
  kind = 'departments',
  id,
  canManage,
  adding,
  onAddingChange,
}: {
  kind?: 'departments' | 'groups';
  id: string;
  canManage: boolean;
  /** Whether the add form is open; it's opened from the page's Actions menu. */
  adding: boolean;
  onAddingChange: (adding: boolean) => void;
}) {
  const { request } = useAuth();
  const confirm = useConfirmation();
  const base = `${kind}/${encodeURIComponent(id)}/events`;
  const noun = kind === 'groups' ? 'group' : 'department';
  const [events, setEvents] = useState<CommunityEvent[] | null>(null);
  const setAdding = onAddingChange;
  const section = useRef<HTMLElement>(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [repeat, setRepeat] = useState<RepeatSettings>(noRepeat);
  const [when, setWhen] = useState<When>(emptyWhen);

  useEffect(() => {
    let active = true;
    request<CommunityEvent[]>(base)
      .then((value) => {
        if (active) setEvents(value);
      })
      .catch(() => {
        if (active) setEvents([]);
      });
    return () => {
      active = false;
    };
  }, [request, base]);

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
      setEvents((current) =>
        [...(current ?? []), created].sort((a, b) =>
          (a.nextDate ?? a.date).localeCompare(b.nextDate ?? b.date),
        ),
      );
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
      toast.error(failure instanceof Error ? failure.message : 'The event could not be added.');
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
      setEvents((current) => current?.filter((entry) => entry.id !== item.id) ?? null);
      toast.success('Event deleted.');
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'The event could not be deleted.');
    } finally {
      setBusy(false);
    }
  }

  if (!events) return null;
  const closeForm = () => {
    if (!busy) {
      setAdding(false);
      setRepeat(noRepeat);
    }
  };
  return (
    <>
      {events.length > 0 && (
        <section className="dept-events" ref={section} aria-labelledby="dept-events-title">
          <div className="dept-events-head">
            <h2 id="dept-events-title">Coming up</h2>
          </div>
          {events.length > 0 && (
            <ul className="dept-events-list">
              {events.map((item) => {
                const next = item.nextDate ?? item.date;
                return (
                  <li key={item.id}>
                    <span className="dept-events-date" aria-hidden="true">
                      <strong>{new Date(`${next}T12:00:00`).getDate()}</strong>
                      {new Intl.DateTimeFormat('en-GB', {
                        month: 'short',
                      }).format(new Date(`${next}T12:00:00`))}
                    </span>
                    <div>
                      <strong>{item.title}</strong>
                      <small>
                        <Clock size={13} aria-hidden="true" />
                        {item.repeat
                          ? `${repeatLabel(item.repeat, item.date)}, next ${formatEventDate(next)}`
                          : spanLabel(item.date, item.endDate)}{' '}
                        · {item.times}
                        {item.location && (
                          <>
                            <MapPin size={13} aria-hidden="true" />
                            {item.location}
                          </>
                        )}
                        {item.repeat && (
                          <>
                            <RepeatIcon size={13} aria-hidden="true" />
                            Repeats
                          </>
                        )}
                        {!item.repeat && item.sendReminder !== false && (
                          <>
                            <BellRing size={13} aria-hidden="true" />
                            Reminder on
                          </>
                        )}
                        {item.showOnWebsite && (
                          <>
                            <Globe size={13} aria-hidden="true" />
                            On the website
                          </>
                        )}
                      </small>
                      {item.description && <p>{item.description}</p>}
                    </div>
                    {canManage && (
                      <button
                        className="dept-events-delete"
                        type="button"
                        aria-label={`Delete ${item.title}`}
                        disabled={busy}
                        onClick={() => {
                          void remove(item);
                        }}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {canManage && events.length > 0 && (
            <p className="dept-events-note">
              Members see these on their calendar in Oasis Connect. Only this {noun}’s members can
              see them unless you share them on the website.
            </p>
          )}
        </section>
      )}
      <Modal open={adding} size="large" title="Add an event" onClose={closeForm}>
        <form
          className="dept-events-form"
          onSubmit={(event) => {
            void add(event);
          }}
        >
          <label className="is-wide">
            What’s happening
            <input
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              maxLength={200}
              placeholder={kind === 'groups' ? 'e.g. Monthly meet-up' : 'e.g. Choir rehearsal'}
              required
            />
          </label>
          <div className="is-wide">
            <EventWhenFields
              idPrefix={`${kind}-event`}
              value={when}
              repeating={Boolean(repeat.repeat)}
              onChange={setWhen}
            />
          </div>
          <label className="is-wide">
            Where <span className="dept-events-optional">Optional</span>
            <input
              value={form.location}
              onChange={(event) => setForm({ ...form, location: event.target.value })}
              maxLength={500}
              placeholder="e.g. Main hall"
            />
          </label>
          <div className="is-wide">
            <RepeatFields
              idPrefix={`${kind}-event`}
              date={when.startDate}
              value={repeat}
              onChange={setRepeat}
            />
          </div>
          <label className="is-wide">
            Details <span className="dept-events-optional">Optional</span>
            <textarea
              rows={2}
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              maxLength={5000}
            />
          </label>
          {!repeat.repeat && (
            <label className="dept-events-check is-wide">
              <input
                type="checkbox"
                checked={form.sendReminder}
                onChange={(event) => setForm({ ...form, sendReminder: event.target.checked })}
              />{' '}
              Send members a reminder {when.startTime ? 'the day' : 'the evening'} before
            </label>
          )}
          <label className="dept-events-check is-wide">
            <input
              type="checkbox"
              checked={form.showOnWebsite}
              onChange={(event) => setForm({ ...form, showOnWebsite: event.target.checked })}
            />{' '}
            Share on the church website{' '}
            <span className="dept-events-optional">
              Listed on the public events page and calendar for everyone to see
            </span>
          </label>
          {form.showOnWebsite && (
            <label className="dept-events-check is-wide">
              <input
                type="checkbox"
                checked={form.isCsr}
                onChange={(event) => setForm({ ...form, isCsr: event.target.checked })}
              />{' '}
              Community outreach (CSR) event{' '}
              <span className="dept-events-optional">Also shown on the outreach page</span>
            </label>
          )}
          <div className="dept-events-actions is-wide">
            <button
              className="btn btn-ghost btn-small"
              type="button"
              disabled={busy}
              onClick={() => {
                closeForm();
              }}
            >
              Cancel
            </button>
            <button className="btn btn-small" type="submit" disabled={busy}>
              {busy ? 'Adding…' : 'Add event'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
