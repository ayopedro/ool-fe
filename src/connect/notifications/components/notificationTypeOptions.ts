import type { NotificationType } from '../../../common/notifications/api/types';

/** What each kind of notification is, for the mute settings. */
export const notificationTypeOptions: {
  type: NotificationType;
  label: string;
  description: string;
}[] = [
  {
    type: 'ANNOUNCEMENT',
    label: 'Announcements',
    description: 'Published updates from the church.',
  },
  {
    type: 'EVENT_REMINDER',
    label: 'Event reminders',
    description: 'Reminders 24 hours before an event.',
  },
  {
    type: 'FELLOWSHIP_POST',
    label: 'Fellowship posts',
    description: 'New posts in your fellowships.',
  },
  {
    type: 'FELLOWSHIP_REPLY',
    label: 'Fellowship replies',
    description: 'New replies in your fellowships.',
  },
  {
    type: 'RECOGNITION',
    label: 'Recognitions',
    description: 'Public recognitions shared for you or your group.',
  },
  {
    type: 'REACTION',
    label: 'Reactions',
    description: 'When someone reacts to your posts or testimonies.',
  },
  { type: 'COMMENT', label: 'Comments', description: 'When someone comments on your posts.' },
  {
    type: 'MENTION',
    label: 'Mentions',
    description: 'When someone @mentions you in a post or comment.',
  },
  {
    type: 'MEMBERSHIP',
    label: 'Joining requests',
    description:
      'When you’re added to or accepted into a group, fellowship or department, and requests to join a fellowship you lead.',
  },
  {
    type: 'DEPARTMENT_POST',
    label: 'Department walls',
    description: 'New posts and replies on walls of departments you’re in.',
  },
  {
    type: 'GROUP_POST',
    label: 'Group walls',
    description: 'New posts and replies on your groups’ walls.',
  },
  {
    type: 'ROSTER',
    label: 'Rota duties',
    description: 'When a department puts you on its monthly rota.',
  },
  {
    type: 'SPOUSE',
    label: 'Spouse and family requests',
    description:
      'When someone asks you to confirm you’re married or their child, or answers your request.',
  },
  {
    type: 'HELP_BANK',
    label: 'Help Bank',
    description: 'When an offer you shared is approved, needs a change or isn’t approved.',
  },
  {
    type: 'QUESTION_ANSWERED',
    label: 'Answers to your questions',
    description: 'When the pastor or the Sunday school answers a question you asked.',
  },
  {
    type: 'QUESTION_ASKED',
    label: 'New questions to answer',
    description: 'For those who answer the question bank: when someone asks a new question.',
  },
  {
    type: 'NEWCOMER',
    label: 'New members',
    description: 'For the Follow-Up department: someone new to welcome.',
  },
  {
    type: 'REPORT',
    label: 'Reports to review',
    description: 'For those who review reports: when a member reports a post, comment or person.',
  },
];
