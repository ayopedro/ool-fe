import { Temporal } from '@js-temporal/polyfill';

export class AmbiguousEventStart extends Error {
  earlierOffset: string;
  laterOffset: string;

  constructor(earlierOffset: string, laterOffset: string) {
    super('This time occurs twice. Choose which UTC offset applies.');
    this.earlierOffset = earlierOffset;
    this.laterOffset = laterOffset;
  }
}

export function eventStart(
  date: string,
  time: string,
  timezone: string,
  occurrence?: 'earlier' | 'later',
): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) || !timezone) {
    throw new Error('Choose a valid date, start time and time zone.');
  }
  try {
    new Intl.DateTimeFormat('en', { timeZone: timezone });
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    throw new Error('Choose a valid IANA time zone, such as Europe/London.');
  }
  try {
    const local = Temporal.PlainDateTime.from(`${date}T${time}`);
    const earlier = local.toZonedDateTime(timezone, {
      disambiguation: 'earlier',
    });
    const later = local.toZonedDateTime(timezone, { disambiguation: 'later' });
    if (!earlier.toPlainDateTime().equals(local) || !later.toPlainDateTime().equals(local)) {
      throw new Error(
        'This time does not exist in the selected time zone because of a clock change.',
      );
    }
    if (earlier.epochNanoseconds !== later.epochNanoseconds && !occurrence) {
      throw new AmbiguousEventStart(earlier.offset, later.offset);
    }
    return (occurrence === 'later' ? later : earlier).toString({
      timeZoneName: 'never',
    });
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    throw new Error('Choose a valid date, start time and time zone.');
  }
}

export function localEventStart(instant: string, timezone: string) {
  const zoned = Temporal.Instant.from(instant).toZonedDateTimeISO(timezone);
  return {
    date: zoned.toPlainDate().toString(),
    time: zoned.toPlainTime().toString({ smallestUnit: 'minute' }),
  };
}
