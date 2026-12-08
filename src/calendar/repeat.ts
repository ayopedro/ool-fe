export type Repeat = '' | 'WEEKLY' | 'FORTNIGHTLY' | 'MONTHLY';

export type RepeatSettings = {
  repeat: Repeat;
  repeatUntil: string;
  skipDates: string[];
};

export const noRepeat: RepeatSettings = {
  repeat: '',
  repeatUntil: '',
  skipDates: [],
};

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const ORDINALS = ['first', 'second', 'third', 'fourth'];

function parts(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  return { weekday: new Date(Date.UTC(year, month - 1, day)).getUTCDay(), day };
}

/** "first", "second"… or "last" (from the fifth week), matching how the API repeats monthly events. */
function weekOfMonth(date: string) {
  const n = Math.ceil(parts(date).day / 7);
  return n >= 5 ? 'last' : ORDINALS[n - 1];
}

/** How a repeating event reads, e.g. "Every Sunday" or "First Sunday of every month". */
export function repeatLabel(repeat: string, date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return '';
  const weekday = WEEKDAYS[parts(date).weekday];
  if (repeat === 'WEEKLY') return `Every ${weekday}`;
  if (repeat === 'FORTNIGHTLY') return `Every other ${weekday}`;
  if (repeat === 'MONTHLY') {
    const which = weekOfMonth(date);
    return `${which.charAt(0).toUpperCase()}${which.slice(1)} ${weekday} of every month`;
  }
  return '';
}

function shift(day: string, days: number) {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, date + days)).toISOString().slice(0, 10);
}

/**
 * Whether a repeating event happens on a date, following the same rules as the API:
 * weekly, fortnightly, or monthly on the same weekday of the month (the fifth counts as last).
 */
export function occursOn(event: Partial<Record<string, string>>, day: string) {
  const start = event.date ?? '';
  if (
    !event.repeat ||
    !/^\d{4}-\d{2}-\d{2}$/.test(start) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
    day < start
  )
    return false;
  if (event.repeatUntil && day > event.repeatUntil) return false;
  if (event.skipDates?.split(',').includes(day)) return false;
  const first = parts(start),
    target = parts(day);
  if (first.weekday !== target.weekday) return false;
  if (event.repeat === 'WEEKLY') return true;
  if (event.repeat === 'FORTNIGHTLY') {
    const [a, b] = [start, day].map((value) => Date.parse(`${value}T00:00:00Z`));
    return Math.round((b - a) / 86_400_000) % 14 === 0;
  }
  if (event.repeat === 'MONTHLY') {
    const which = weekOfMonth(start);
    if (which !== 'last') return weekOfMonth(day) === which && Math.ceil(target.day / 7) < 5;
    return shift(day, 7).slice(0, 7) !== day.slice(0, 7);
  }
  return false;
}

export const DURATIONS = [
  { value: '', label: 'Not set' },
  { value: '30', label: '30 minutes' },
  { value: '45', label: '45 minutes' },
  { value: '60', label: '1 hour' },
  { value: '90', label: '1½ hours' },
  { value: '105', label: '1¾ hours' },
  { value: '120', label: '2 hours' },
  { value: '150', label: '2½ hours' },
  { value: '180', label: '3 hours' },
  { value: '240', label: '4 hours' },
  { value: '360', label: '6 hours' },
];

/** The repeat fields for an API request body. */
export function repeatBody(settings: RepeatSettings) {
  return settings.repeat
    ? {
        repeat: settings.repeat,
        repeatUntil: settings.repeatUntil || null,
        skipDates: settings.skipDates,
      }
    : { repeat: null, repeatUntil: null, skipDates: [] };
}
