import { clockTime } from '../../lib/dates.ts';
import { apiRequest } from '../../auth/api/auth';
import { authenticatedRequest } from '../../auth/session';
import type { EmailPreferences, MemberEmailSettings } from './types';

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
  return `${WEEKDAYS[day] ?? 'Saturday'}s at ${clockTime(time)}`;
}

export const getEmailPreferences = () =>
  authenticatedRequest<EmailPreferences>('email/preferences');
export const saveEmailPreferences = (
  changes: Partial<Pick<EmailPreferences, 'emailsOn' | 'weeklySummary' | 'eventReminders'>>,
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
