import { useState } from 'react';
import { Repeat as RepeatIcon, X } from 'lucide-react';
import { formatEventDate } from '../../content/events';
import { repeatLabel, type Repeat, type RepeatSettings } from '../repeat';
import './RepeatFields.css';

/** Repeat options for an event: how often, until when, and dates to skip. */
export function RepeatFields({
  date,
  value,
  onChange,
  idPrefix,
}: {
  date: string;
  value: RepeatSettings;
  onChange: (value: RepeatSettings) => void;
  idPrefix: string;
}) {
  const [skip, setSkip] = useState('');
  const hasDate = /^\d{4}-\d{2}-\d{2}$/.test(date);
  const options: { value: Repeat; label: string }[] = [
    { value: '', label: 'Doesn’t repeat' },
    {
      value: 'WEEKLY',
      label: hasDate ? repeatLabel('WEEKLY', date) : 'Every week',
    },
    {
      value: 'FORTNIGHTLY',
      label: hasDate ? repeatLabel('FORTNIGHTLY', date) : 'Every two weeks',
    },
    {
      value: 'MONTHLY',
      label: hasDate ? repeatLabel('MONTHLY', date) : 'Monthly, on the same weekday',
    },
  ];
  const addSkip = () => {
    if (!skip || value.skipDates.includes(skip)) return;
    onChange({ ...value, skipDates: [...value.skipDates, skip].sort() });
    setSkip('');
  };
  return (
    <div className="repeat-fields">
      <label htmlFor={`${idPrefix}-repeat`}>
        <RepeatIcon size={15} aria-hidden="true" /> Repeats
      </label>
      <select
        id={`${idPrefix}-repeat`}
        value={value.repeat}
        onChange={(event) => onChange({ ...value, repeat: event.target.value as Repeat })}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {value.repeat && (
        <>
          <p className="repeat-fields-hint">
            Shown on the calendar every time it happens. Repeating events don&rsquo;t send
            day-before reminders.
          </p>
          <div className="repeat-fields-row">
            <label>
              Last date <span>Optional</span>
              <input
                type="date"
                min={date || undefined}
                value={value.repeatUntil}
                onChange={(event) => onChange({ ...value, repeatUntil: event.target.value })}
              />
            </label>
            <label>
              Skip a date <span>e.g. no service that day</span>
              <span className="repeat-fields-skip">
                <input
                  type="date"
                  min={date || undefined}
                  value={skip}
                  onChange={(event) => setSkip(event.target.value)}
                />
                <button
                  className="btn btn-small btn-ghost"
                  type="button"
                  disabled={!skip}
                  onClick={addSkip}
                >
                  Skip
                </button>
              </span>
            </label>
          </div>
          {value.skipDates.length > 0 && (
            <ul className="repeat-fields-skipped" aria-label="Skipped dates">
              {value.skipDates.map((day) => (
                <li key={day}>
                  {formatEventDate(day)}
                  <button
                    type="button"
                    aria-label={`Stop skipping ${formatEventDate(day)}`}
                    onClick={() =>
                      onChange({
                        ...value,
                        skipDates: value.skipDates.filter((item) => item !== day),
                      })
                    }
                  >
                    <X size={13} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
