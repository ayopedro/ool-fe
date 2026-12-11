import {
  EVENT_LEVELS,
  LEVEL_LABELS,
  isEventLevel,
  resolveWhen,
  whenLabel,
} from '../../../common/content/eventSpan';
import type { EventSchedule } from '../useEventEditor';
import { EventWhenFields } from '../../../common/calendar/components/EventWhenFields';
import { RepeatFields } from '../../../common/calendar/components/RepeatFields';

/** When the event happens and how it shows: dates and times, level, repeats and reminders. */
export function EventScheduleFields({ schedule }: { schedule: EventSchedule }) {
  const {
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
  } = schedule;
  const resolved = resolveWhen(when, Boolean(repeat.repeat));
  return (
    <>
      <EventWhenFields
        idPrefix="event"
        value={when}
        repeating={Boolean(repeat.repeat)}
        timezone={startTimezone}
        onChange={changeWhen}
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
              if (value === '' || value === 'earlier' || value === 'later') setOccurrence(value);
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
          placeholder={'error' in resolved ? 'e.g. 9am & 11am' : whenLabel(resolved)}
          onChange={(e) => setShownAs(e.target.value)}
        />
        <span className="small">
          Leave empty to show it from the start and end. Fill it in for something like two sittings.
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
              No, it&rsquo;s in addition to{' '}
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
    </>
  );
}
