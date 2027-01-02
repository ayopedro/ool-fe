export type NotificationType =
  | 'ANNOUNCEMENT'
  | 'EVENT_REMINDER'
  | 'FELLOWSHIP_POST'
  | 'FELLOWSHIP_REPLY'
  | 'RECOGNITION'
  | 'REACTION'
  | 'COMMENT'
  | 'DEPARTMENT_POST'
  | 'MEMBERSHIP'
  | 'MENTION'
  | 'GROUP_POST'
  | 'NEWCOMER'
  | 'ROSTER'
  | 'QUESTION_ASKED'
  | 'QUESTION_ANSWERED'
  | 'REPORT'
  | 'SPOUSE'
  | 'HELP_BANK';

export type Notification = {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  createdAt: string;
  readAt: string | null;
  target: {
    kind:
      | 'ANNOUNCEMENT'
      | 'EVENT'
      | 'FELLOWSHIP_POST'
      | 'RECOGNITION'
      | 'MEMBER_POST'
      | 'TESTIMONY'
      | 'DEPARTMENT_POST'
      | 'GROUP'
      | 'FELLOWSHIP'
      | 'DEPARTMENT'
      | 'NEWCOMER'
      | 'QUESTION'
      | 'REPORT'
      | 'SPOUSE'
      | 'HELP_BANK';
    id: string;
    fellowshipId?: string;
  };
};

export type NotificationPage = {
  items: Notification[];
  nextCursor: string | null;
};
export type NotificationPreferences = {
  /** Off: no notifications at all, keeping the choices below. */
  notificationsOn: boolean;
  mutedTypes: NotificationType[];
  mutedFellowshipIds: string[];
};
export type NotificationFellowship = { id: string; name: string; slug: string };

export type NotificationStatus = 'unread' | 'read';

/** What a member chose, and whether the church sends each kind at all. */
export type EmailPreferences = {
  /** Off: no emails at all, keeping the choices below. */
  emailsOn: boolean;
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
