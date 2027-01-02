import { EventWhenFields } from '../../../common/calendar/components/EventWhenFields';
import { RepeatFields } from '../../../common/calendar/components/RepeatFields';
import type { TeamEvents } from '../useTeamEvents';

/** The fields for adding a team event. */
export function TeamEventForm({ team }: { team: TeamEvents }) {
  const { kind, form, setForm, when, repeat, busy } = team;
  return (
    <form
      className="dept-events-form"
      onSubmit={(event) => {
        void team.add(event);
      }}
    >
      <label className="is-wide">
        What&rsquo;s happening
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
          onChange={team.setWhen}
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
          onChange={team.setRepeat}
        />
      </div>
      <label className="is-wide">
        Details <span className="dept-events-optional">Optional</span>
        <textarea
          placeholder="e.g. Arrive 30 minutes early for a sound check"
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
          onClick={team.closeForm}
        >
          Cancel
        </button>
        <button className="btn btn-small" type="submit" disabled={busy}>
          {busy ? 'Adding…' : 'Add event'}
        </button>
      </div>
    </form>
  );
}
