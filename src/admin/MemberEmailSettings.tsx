import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Send } from 'lucide-react';
import { Loading } from '../components/Loading';
import {
  getMemberEmailSettings,
  saveMemberEmailSettings,
  scheduleLabel,
  sendTestSummary,
  WEEKDAYS,
} from '../notifications/emails';
import type { MemberEmailSettings as Settings } from '../notifications/emails';

/**
 * When the weekly summary goes out, and pausing summaries or reminder emails. Members choose
 * whether to get them in their profile.
 */
export function MemberEmailSettings() {
  const [saved, setSaved] = useState<Settings | null>(null);
  const [form, setForm] = useState<Settings | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<'save' | 'test' | null>(null);

  useEffect(() => {
    let active = true;
    getMemberEmailSettings()
      .then((value) => {
        if (active) {
          setSaved(value);
          setForm(value);
        }
      })
      .catch((failure: unknown) => {
        if (active)
          setError(
            failure instanceof Error
              ? failure.message
              : 'Member email settings could not be loaded.',
          );
      });
    return () => {
      active = false;
    };
  }, []);

  async function save() {
    if (!form || busy) return;
    setBusy('save');
    try {
      const value = await saveMemberEmailSettings(form);
      setSaved(value);
      setForm(value);
      toast.success('Member email settings saved.');
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'The settings could not be saved.');
    } finally {
      setBusy(null);
    }
  }

  async function test() {
    if (busy) return;
    setBusy('test');
    try {
      toast.success(`This week’s summary was sent to ${(await sendTestSummary()).sentTo}.`);
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'The test email could not be sent.');
    } finally {
      setBusy(null);
    }
  }

  const changed = Boolean(form && saved && JSON.stringify(form) !== JSON.stringify(saved));
  return (
    <section
      className="email-settings-section member-email-settings"
      aria-labelledby="member-emails-heading"
    >
      <h2 id="member-emails-heading">Member emails</h2>
      <p>
        The weekly summary and event reminders members can choose to get. Nobody gets them until
        they turn them on in their profile. They’re sent with the newsletter’s delivery settings
        below.
      </p>
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : !form ? (
        <Loading className="newsletter-feedback">Loading member email settings…</Loading>
      ) : (
        <div className="newsletter-form email-settings-form">
          <label className="member-email-check">
            <input
              type="checkbox"
              checked={form.summaryEnabled}
              disabled={Boolean(busy)}
              onChange={(event) => setForm({ ...form, summaryEnabled: event.target.checked })}
            />
            <span>
              <strong>Send the weekly summary</strong>
              <small>
                Each member’s events and rota duties for the week ahead, and the week’s
                announcements. A calendar file comes with it.
              </small>
            </span>
          </label>
          {form.summaryEnabled && (
            <div className="member-email-when">
              <label>
                Day
                <select
                  value={form.summaryDay}
                  disabled={Boolean(busy)}
                  onChange={(event) => setForm({ ...form, summaryDay: Number(event.target.value) })}
                >
                  {WEEKDAYS.map((day, index) => (
                    <option key={day} value={index}>
                      {day}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Time (UK)
                <input
                  type="time"
                  value={form.summaryTime}
                  required
                  disabled={Boolean(busy)}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      summaryTime: event.target.value || form.summaryTime,
                    })
                  }
                />
              </label>
            </div>
          )}
          <label className="member-email-check">
            <input
              type="checkbox"
              checked={form.remindersEnabled}
              disabled={Boolean(busy)}
              onChange={(event) => setForm({ ...form, remindersEnabled: event.target.checked })}
            />
            <span>
              <strong>Send event reminder emails</strong>
              <small>
                The day before an event, or the evening before for all-day ones, with a calendar
                file. Only for events that send reminders.
              </small>
            </span>
          </label>
          <p className="member-email-summary">
            {form.summaryEnabled
              ? `Summaries go out ${scheduleLabel(form.summaryDay, form.summaryTime)}.`
              : 'Summaries are paused.'}{' '}
            {form.remindersEnabled ? 'Reminder emails are on.' : 'Reminder emails are paused.'}
          </p>
          <div className="member-email-actions">
            <button
              className="btn"
              type="button"
              disabled={Boolean(busy) || !changed}
              onClick={() => {
                void save();
              }}
            >
              {busy === 'save' ? 'Saving…' : 'Save member email settings'}
            </button>
            <button
              className="btn btn-ghost"
              type="button"
              disabled={Boolean(busy)}
              onClick={() => {
                void test();
              }}
            >
              <Send size={16} aria-hidden="true" />
              {busy === 'test' ? 'Sending…' : 'Email me this week’s summary'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
