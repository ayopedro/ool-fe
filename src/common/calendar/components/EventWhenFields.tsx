import { resolveWhen, whenLabel, type When } from '../../content/eventSpan';
import './EventWhenFields.css';

/**
 * When an event starts and ends. Only the first day is needed: times are optional (all-day
 * events and programmes over several days often have none), and a repeating event has no last day.
 */
export function EventWhenFields({
  idPrefix,
  value,
  onChange,
  repeating,
  timezone = 'Europe/London',
}: {
  idPrefix: string;
  value: When;
  onChange: (value: When) => void;
  repeating: boolean;
  timezone?: string;
}) {
  const set = (changes: Partial<When>) => onChange({ ...value, ...changes });
  const resolved = resolveWhen(value, repeating);
  const preview = 'error' in resolved ? null : whenLabel(resolved);
  const hint = `${idPrefix}-when-hint`;
  return (
    <fieldset className="event-when" aria-describedby={hint}>
      <legend>When</legend>
      <div className="event-when-row">
        <label>
          <span className="event-when-label">{repeating ? 'First day' : 'Starts'}</span>
          <input
            type="date"
            required
            value={value.startDate}
            onChange={(event) => {
              const startDate = event.target.value;
              // Keep the last day after the first.
              set({
                startDate,
                endDate: value.endDate && value.endDate < startDate ? '' : value.endDate,
              });
            }}
          />
        </label>
        <label>
          <span className="event-when-label">
            Start time <span className="event-when-optional">Optional</span>
          </span>
          <input
            type="time"
            value={value.startTime}
            onChange={(event) =>
              set({
                startTime: event.target.value,
                ...(event.target.value ? {} : { endTime: '' }),
              })
            }
          />
        </label>
      </div>
      <div className="event-when-row">
        {!repeating && (
          <label>
            <span className="event-when-label">
              Ends <span className="event-when-optional">Optional, for more than one day</span>
            </span>
            <input
              type="date"
              min={value.startDate || undefined}
              value={value.endDate}
              onChange={(event) => set({ endDate: event.target.value })}
            />
          </label>
        )}
        <label>
          <span className="event-when-label">
            End time{' '}
            <span className="event-when-optional">
              {value.startTime ? 'Optional' : 'Add a start time first'}
            </span>
          </span>
          <input
            type="time"
            disabled={!value.startTime}
            value={value.endTime}
            onChange={(event) => set({ endTime: event.target.value })}
          />
        </label>
      </div>
      <p className="event-when-hint" id={hint}>
        {'error' in resolved && value.startDate ? (
          <span className="event-when-error">{resolved.error}</span>
        ) : preview ? (
          <>
            Shows as <strong>{preview}</strong>.{' '}
          </>
        ) : null}
        {timezone === 'Europe/London' ? 'UK time.' : `In ${timezone}.`} Leave the times empty for an
        all-day event
        {repeating ? '' : ' or a programme over several days'}.
      </p>
    </fieldset>
  );
}
