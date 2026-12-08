import { apiRequest } from '../auth/api';
import { authenticatedRequest } from '../auth/session';

/** What a member chose, and whether the church sends each kind at all. */
export type EmailPreferences = {
  weeklySummary: boolean;
  eventReminders: boolean;
  summaryEnabled: boolean;
  /** 0 = Sunday … 6 = Saturday, UK time. */
  summaryDay: number;
  summaryTime: string;
  remindersEnabled: boolean;
};

/** When the weekly summary goes, set by admins. */
export type MemberEmailSettings = Pick<
  EmailPreferences,
  'summaryEnabled' | 'summaryDay' | 'summaryTime' | 'remindersEnabled'
>;

export const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

/** "Saturdays at 6pm". */
export function scheduleLabel(day: number, time: string) {
  const [hours, minutes] = time.split(':').map(Number);
  const clock = `${hours % 12 || 12}${minutes ? `:${String(minutes).padStart(2, '0')}` : ''}${hours >= 12 ? 'pm' : 'am'}`;
  return `${WEEKDAYS[day] ?? 'Saturday'}s at ${clock}`;
}

export const getEmailPreferences = () =>
  authenticatedRequest<EmailPreferences>('email/preferences');
export const saveEmailPreferences = (
  changes: Partial<Pick<EmailPreferences, 'weeklySummary' | 'eventReminders'>>,
) => authenticatedRequest<EmailPreferences>('email/preferences', 'PUT', changes);
/** From the link in an email: works without signing in. */
export const unsubscribeFromEmail = (token: string) =>
  apiRequest<{ unsubscribed: 'summary' | 'reminders' }>('email/unsubscribe', {
    method: 'POST',
    body: { token },
  });

export const getMemberEmailSettings = () =>
  authenticatedRequest<MemberEmailSettings>('settings/member-emails');
export const saveMemberEmailSettings = (settings: Partial<MemberEmailSettings>) =>
  authenticatedRequest<MemberEmailSettings>('settings/member-emails', 'PUT', settings);
export const sendTestSummary = () =>
  authenticatedRequest<{ sentTo: string }>('settings/member-emails/test', 'POST');
