import { PASSWORD_CHANGED_NOTICE } from '../../common/auth/formSchemas';

/** Pages people can be sent back to after signing in, besides group, fellowship, quiz and Bible links. */
const returnPaths = [
  '/admin',
  '/admin/members',
  '/admin/events',
  '/admin/departments',
  '/admin/email-settings',
  '/admin/announcements',
  '/admin/newsletter',
  '/admin/fellowship-manual',
  '/admin/sunday-school/manual',
  '/admin/access',
  '/admin/audit',
  '/admin/homepage',
  '/admin/groups',
  '/portal',
  '/portal/notifications',
  '/portal/profile',
  '/portal/profile/settings',
  '/portal/delete-account',
  '/portal/people',
  '/portal/community',
  '/portal/counselling',
  '/portal/testimony',
  '/admin/testimonies',
  '/portal/groups',
  '/portal/departments',
  '/portal/fellowships',
  '/portal/prayer-wall',
  '/portal/recognition-feedback',
  '/portal/celebrations',
  '/portal/calendar',
  '/portal/sunday-school',
  '/portal/trivia',
  '/admin/trivia',
  '/admin/quizzes',
  '/portal/ask',
  '/portal/question-bank',
  '/admin/question-bank',
  '/help-bank',
  '/help-bank/offer',
  '/help-bank/request',
  '/help-bank/activity',
  '/admin/help-bank',
];

const field = (state: unknown, name: string): unknown =>
  state && typeof state === 'object' && name in state
    ? (state as Record<string, unknown>)[name]
    : undefined;

/** Where to go after signing in, when the page that sent them here is one we allow. */
export function loginReturnTo(state: unknown): string | undefined {
  const returnTo = field(state, 'returnTo');
  return typeof returnTo === 'string' &&
    (/^\/(?:fellowships|groups|quiz)\/[^/?#]+$/.test(returnTo) ||
      /^\/portal\/bible(?:\/[A-Za-z0-9]+\.[0-9A-Za-z]+(?:\.[0-9-]+)?)?$/.test(returnTo) ||
      returnPaths.includes(returnTo))
    ? returnTo
    : undefined;
}

/** The notice to show after changing a password, if that's why they're here. */
export function loginNotice(state: unknown): string | undefined {
  return field(state, 'notice') === PASSWORD_CHANGED_NOTICE ? PASSWORD_CHANGED_NOTICE : undefined;
}
