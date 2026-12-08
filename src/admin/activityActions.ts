import {
  AlertTriangle,
  Flag,
  ArrowUpRight,
  BookOpen,
  Building2,
  CalendarDays,
  Camera,
  Check,
  ClipboardList,
  Eye,
  Hand,
  HandHeart,
  HandHelping,
  Heart,
  KeyRound,
  LogIn,
  LogOut,
  Mail,
  Megaphone,
  MessageCircle,
  MessageSquareText,
  Minus,
  Newspaper,
  Pencil,
  Plus,
  Settings,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type Mark = 'add' | 'edit' | 'remove' | 'approve' | 'decline' | 'in' | 'fail' | 'view';

/**
 * How each recorded action reads: what was done to the thing named, what it says when there's
 * no name, the subject's icon and a small badge for the kind of change.
 */
export const ACTIONS: Record<
  string,
  { named: string; unnamed: string; icon: LucideIcon; mark: Mark }
> = {
  login: { named: 'signed in', unnamed: 'signed in', icon: LogIn, mark: 'in' },
  password_change: {
    named: 'changed their password',
    unnamed: 'changed their password',
    icon: KeyRound,
    mark: 'edit',
  },
  password_reset: {
    named: 'reset their password',
    unnamed: 'reset their password',
    icon: KeyRound,
    mark: 'edit',
  },
  access_profile_create: {
    named: 'created the role',
    unnamed: 'created a role',
    icon: ShieldCheck,
    mark: 'add',
  },
  access_profile_update: {
    named: 'updated the role',
    unnamed: 'updated a role',
    icon: ShieldCheck,
    mark: 'edit',
  },
  access_profile_delete: {
    named: 'deleted the role',
    unnamed: 'deleted a role',
    icon: ShieldCheck,
    mark: 'remove',
  },
  access_role_assign: {
    named: 'changed access for',
    unnamed: 'changed someone’s access',
    icon: ShieldCheck,
    mark: 'edit',
  },
  member_profile_update: {
    named: 'updated their profile',
    unnamed: 'updated their profile',
    icon: Users,
    mark: 'edit',
  },
  member_admin_update: {
    named: 'updated the member',
    unnamed: 'updated a member',
    icon: Users,
    mark: 'edit',
  },
  report_resolve: {
    named: 'dealt with the',
    unnamed: 'dealt with a report',
    icon: Flag,
    mark: 'edit',
  },
  member_suspension_update: {
    named: 'changed the suspension of',
    unnamed: 'suspended or restored a member',
    icon: Users,
    mark: 'edit',
  },
  group_create: {
    named: 'created the group',
    unnamed: 'created a group',
    icon: Users,
    mark: 'add',
  },
  group_update: {
    named: 'updated the group',
    unnamed: 'updated a group',
    icon: Users,
    mark: 'edit',
  },
  group_archive: {
    named: 'archived the group',
    unnamed: 'archived a group',
    icon: Users,
    mark: 'remove',
  },
  group_join: {
    named: 'joined',
    unnamed: 'joined a group',
    icon: Users,
    mark: 'add',
  },
  group_leave: {
    named: 'left',
    unnamed: 'left a group',
    icon: Users,
    mark: 'remove',
  },
  group_member_add: {
    named: 'added a member to',
    unnamed: 'added a group member',
    icon: UserPlus,
    mark: 'add',
  },
  group_member_remove: {
    named: 'removed a member from',
    unnamed: 'removed a group member',
    icon: Users,
    mark: 'remove',
  },
  group_request_approve: {
    named: 'approved a request to join',
    unnamed: 'approved a group request',
    icon: Users,
    mark: 'approve',
  },
  group_request_reject: {
    named: 'declined a request to join',
    unnamed: 'declined a group request',
    icon: Users,
    mark: 'decline',
  },
  department_create: {
    named: 'created the department',
    unnamed: 'created a department',
    icon: Building2,
    mark: 'add',
  },
  department_update: {
    named: 'updated the department',
    unnamed: 'updated a department',
    icon: Building2,
    mark: 'edit',
  },
  department_archive: {
    named: 'archived the department',
    unnamed: 'archived a department',
    icon: Building2,
    mark: 'remove',
  },
  department_restore: {
    named: 'restored the department',
    unnamed: 'restored a department',
    icon: Building2,
    mark: 'add',
  },
  department_member_add: {
    named: 'added a member to',
    unnamed: 'added a department member',
    icon: UserPlus,
    mark: 'add',
  },
  department_member_remove: {
    named: 'removed a member from',
    unnamed: 'removed a department member',
    icon: Building2,
    mark: 'remove',
  },
  fellowship_create: {
    named: 'started the house fellowship',
    unnamed: 'started a house fellowship',
    icon: Users,
    mark: 'add',
  },
  newcomer_create: {
    named: 'added the new member',
    unnamed: 'added a new member',
    icon: UserPlus,
    mark: 'add',
  },
  newcomer_update: {
    named: 'updated the new member',
    unnamed: 'updated a new member',
    icon: UserPlus,
    mark: 'edit',
  },
  newcomer_invite: {
    named: 'invited to Oasis Connect',
    unnamed: 'invited a new member to Oasis Connect',
    icon: UserPlus,
    mark: 'add',
  },
  event_create: {
    named: 'created the event',
    unnamed: 'created an event',
    icon: CalendarDays,
    mark: 'add',
  },
  event_update: {
    named: 'updated the event',
    unnamed: 'updated an event',
    icon: CalendarDays,
    mark: 'edit',
  },
  roster_save: {
    named: 'saved the rota for',
    unnamed: 'saved a rota',
    icon: ClipboardList,
    mark: 'edit',
  },
  roster_delete: {
    named: 'deleted the rota for',
    unnamed: 'deleted a rota',
    icon: ClipboardList,
    mark: 'remove',
  },
  announcement_create: {
    named: 'drafted the announcement',
    unnamed: 'drafted an announcement',
    icon: Megaphone,
    mark: 'add',
  },
  announcement_update: {
    named: 'updated the announcement',
    unnamed: 'updated an announcement',
    icon: Megaphone,
    mark: 'edit',
  },
  announcement_delete: {
    named: 'deleted the announcement',
    unnamed: 'deleted an announcement',
    icon: Megaphone,
    mark: 'remove',
  },
  announcement_publish: {
    named: 'published the announcement',
    unnamed: 'published an announcement',
    icon: Megaphone,
    mark: 'approve',
  },
  testimony_submit: {
    named: 'shared a testimony',
    unnamed: 'shared a testimony',
    icon: Hand,
    mark: 'add',
  },
  testimony_approve: {
    named: 'approved the testimony',
    unnamed: 'approved a testimony',
    icon: Hand,
    mark: 'approve',
  },
  testimony_reject: {
    named: 'declined the testimony',
    unnamed: 'declined a testimony',
    icon: Hand,
    mark: 'decline',
  },
  manual_lesson_create: {
    named: 'added the lesson',
    unnamed: 'added a manual lesson',
    icon: BookOpen,
    mark: 'add',
  },
  manual_lesson_update: {
    named: 'updated the lesson',
    unnamed: 'updated a manual lesson',
    icon: BookOpen,
    mark: 'edit',
  },
  manual_lesson_delete: {
    named: 'deleted the lesson',
    unnamed: 'deleted a manual lesson',
    icon: BookOpen,
    mark: 'remove',
  },
  quiz_update: {
    named: 'updated the quiz for',
    unnamed: 'updated a lesson quiz',
    icon: BookOpen,
    mark: 'edit',
  },
  trivia_question_create: {
    named: 'added a trivia question',
    unnamed: 'added a trivia question',
    icon: BookOpen,
    mark: 'add',
  },
  trivia_question_update: {
    named: 'edited a trivia question',
    unnamed: 'edited a trivia question',
    icon: BookOpen,
    mark: 'edit',
  },
  bulletin_create: {
    named: 'uploaded the bulletin for',
    unnamed: 'uploaded a bulletin',
    icon: BookOpen,
    mark: 'add',
  },
  bulletin_replace: {
    named: 'replaced the bulletin for',
    unnamed: 'replaced a bulletin',
    icon: BookOpen,
    mark: 'edit',
  },
  bulletin_delete: {
    named: 'deleted the bulletin',
    unnamed: 'deleted a bulletin',
    icon: BookOpen,
    mark: 'remove',
  },
  church_settings_update: {
    named: 'changed the church settings',
    unnamed: 'changed the church settings',
    icon: Settings,
    mark: 'edit',
  },
  homepage_settings_update: {
    named: 'changed the homepage',
    unnamed: 'changed the homepage',
    icon: Settings,
    mark: 'edit',
  },
  livestream_settings_update: {
    named: 'changed the livestream settings',
    unnamed: 'changed the livestream settings',
    icon: Settings,
    mark: 'edit',
  },
  auth_email_settings_update: {
    named: 'changed the sign-in email settings',
    unnamed: 'changed the sign-in email settings',
    icon: Settings,
    mark: 'edit',
  },
  newsletter_email_settings_update: {
    named: 'changed the newsletter email settings',
    unnamed: 'changed the newsletter email settings',
    icon: Settings,
    mark: 'edit',
  },
  member_email_settings_update: {
    named: 'changed when member emails go out',
    unnamed: 'changed when member emails go out',
    icon: Settings,
    mark: 'edit',
  },
  // Actions that had no wording yet.
  logout: {
    named: 'signed out',
    unnamed: 'signed out',
    icon: LogOut,
    mark: 'remove',
  },
  member_delete: {
    named: 'deleted the member',
    unnamed: 'deleted a member',
    icon: Users,
    mark: 'remove',
  },
  member_self_delete: {
    named: 'deleted their own account',
    unnamed: 'deleted their own account',
    icon: Users,
    mark: 'remove',
  },
  group_delete: {
    named: 'deleted the group',
    unnamed: 'deleted a group',
    icon: Users,
    mark: 'remove',
  },
  group_post_delete: {
    named: 'deleted a post in',
    unnamed: 'deleted a group post',
    icon: Users,
    mark: 'remove',
  },
  department_delete: {
    named: 'deleted the department',
    unnamed: 'deleted a department',
    icon: Building2,
    mark: 'remove',
  },
  department_post_delete: {
    named: 'deleted a post in',
    unnamed: 'deleted a department post',
    icon: Building2,
    mark: 'remove',
  },
  fellowship_update: {
    named: 'updated the house fellowship',
    unnamed: 'updated a house fellowship',
    icon: Users,
    mark: 'edit',
  },
  fellowship_membership_request: {
    named: 'asked to join',
    unnamed: 'asked to join a house fellowship',
    icon: Users,
    mark: 'add',
  },
  fellowship_membership_approve: {
    named: 'approved a request to join',
    unnamed: 'approved a fellowship request',
    icon: Users,
    mark: 'approve',
  },
  fellowship_membership_reject: {
    named: 'declined a request to join',
    unnamed: 'declined a fellowship request',
    icon: Users,
    mark: 'decline',
  },
  fellowship_post_create: {
    named: 'posted in',
    unnamed: 'posted in a house fellowship',
    icon: MessageSquareText,
    mark: 'add',
  },
  fellowship_reply_create: {
    named: 'replied in',
    unnamed: 'replied in a house fellowship',
    icon: MessageCircle,
    mark: 'add',
  },
  fellowship_post_delete: {
    named: 'deleted a post in',
    unnamed: 'deleted a fellowship post',
    icon: Users,
    mark: 'remove',
  },
  class_quiz_create: {
    named: 'created the class quiz',
    unnamed: 'created a class quiz',
    icon: BookOpen,
    mark: 'add',
  },
  class_quiz_update: {
    named: 'updated the class quiz',
    unnamed: 'updated a class quiz',
    icon: BookOpen,
    mark: 'edit',
  },
  class_quiz_open: {
    named: 'opened the class quiz',
    unnamed: 'opened a class quiz',
    icon: BookOpen,
    mark: 'approve',
  },
  class_quiz_close: {
    named: 'closed the class quiz',
    unnamed: 'closed a class quiz',
    icon: BookOpen,
    mark: 'remove',
  },
  class_quiz_delete: {
    named: 'deleted the class quiz',
    unnamed: 'deleted a class quiz',
    icon: BookOpen,
    mark: 'remove',
  },
  question_answer: {
    named: 'answered the question',
    unnamed: 'answered a question',
    icon: MessageCircle,
    mark: 'edit',
  },
  question_publish: {
    named: 'published the question',
    unnamed: 'published a question',
    icon: MessageCircle,
    mark: 'approve',
  },
  question_status_update: {
    named: 'changed the status of a question',
    unnamed: 'changed the status of a question',
    icon: MessageCircle,
    mark: 'edit',
  },
  announcement_submit: {
    named: 'asked for approval of the announcement',
    unnamed: 'sent an announcement for approval',
    icon: Megaphone,
    mark: 'add',
  },
  announcement_reject: {
    named: 'declined the announcement',
    unnamed: 'declined an announcement',
    icon: Megaphone,
    mark: 'decline',
  },
  event_submit: {
    named: 'asked for approval of the event',
    unnamed: 'sent an event for approval',
    icon: CalendarDays,
    mark: 'add',
  },
  event_publish: {
    named: 'published the event',
    unnamed: 'published an event',
    icon: CalendarDays,
    mark: 'approve',
  },
  event_reject: {
    named: 'declined the event',
    unnamed: 'declined an event',
    icon: CalendarDays,
    mark: 'decline',
  },
  feed_post_create: {
    named: 'shared a post',
    unnamed: 'shared a post',
    icon: Newspaper,
    mark: 'add',
  },
  feed_post_delete: {
    named: 'deleted a post',
    unnamed: 'deleted a post',
    icon: Newspaper,
    mark: 'remove',
  },
  feed_comment_delete: {
    named: 'deleted a comment',
    unnamed: 'deleted a comment',
    icon: MessageCircle,
    mark: 'remove',
  },
  newsletter_send: {
    named: 'sent the newsletter',
    unnamed: 'sent a newsletter',
    icon: Mail,
    mark: 'add',
  },
  newsletter_retry: {
    named: 'retried the newsletter',
    unnamed: 'retried sending a newsletter',
    icon: Mail,
    mark: 'edit',
  },
  newsletter_cancel: {
    named: 'cancelled the newsletter',
    unnamed: 'cancelled a newsletter',
    icon: Mail,
    mark: 'remove',
  },
  newcomer_note_add: {
    named: 'added a note about',
    unnamed: 'added a note about a new member',
    icon: UserPlus,
    mark: 'edit',
  },
  // Getting in.
  signup: {
    named: 'started signing up',
    unnamed: 'started signing up',
    icon: UserPlus,
    mark: 'add',
  },
  signup_google: {
    named: 'signed up with Google',
    unnamed: 'signed up with Google',
    icon: UserPlus,
    mark: 'add',
  },
  email_verified: {
    named: 'confirmed their email address',
    unnamed: 'confirmed their email address',
    icon: Mail,
    mark: 'approve',
  },
  signup_complete: {
    named: 'set a password and finished signing up',
    unnamed: 'set a password and finished signing up',
    icon: KeyRound,
    mark: 'approve',
  },
  login_failed: {
    named: 'couldn’t sign in:',
    unnamed: 'couldn’t sign in',
    icon: AlertTriangle,
    mark: 'fail',
  },
  code_failed: {
    named: 'entered a wrong or expired code:',
    unnamed: 'entered a wrong or expired code',
    icon: AlertTriangle,
    mark: 'fail',
  },
  password_reset_request: {
    named: 'asked to reset their password',
    unnamed: 'asked to reset their password',
    icon: KeyRound,
    mark: 'edit',
  },
  // What members do.
  page_view: {
    named: 'opened',
    unnamed: 'opened a page',
    icon: Eye,
    mark: 'view',
  },
  onboarding_complete: {
    named: 'finished the welcome steps',
    unnamed: 'finished the welcome steps',
    icon: Sparkles,
    mark: 'approve',
  },
  profile_photo_update: {
    named: 'changed their photo',
    unnamed: 'changed their photo',
    icon: Camera,
    mark: 'edit',
  },
  profile_photo_remove: {
    named: 'removed their photo',
    unnamed: 'removed their photo',
    icon: Camera,
    mark: 'remove',
  },
  member_email_preferences_update: {
    named: 'changed their email preferences',
    unnamed: 'changed their email preferences',
    icon: Mail,
    mark: 'edit',
  },
  calendar_feed_reset: {
    named: 'reset their calendar link',
    unnamed: 'reset their calendar link',
    icon: CalendarDays,
    mark: 'edit',
  },
  department_join_request: {
    named: 'asked to join',
    unnamed: 'asked to join a department',
    icon: Building2,
    mark: 'add',
  },
  department_join_cancel: {
    named: 'cancelled their request to join',
    unnamed: 'cancelled a request to join a department',
    icon: Building2,
    mark: 'remove',
  },
  department_request_decline: {
    named: 'declined a request to join',
    unnamed: 'declined a department request',
    icon: Building2,
    mark: 'decline',
  },
  department_post_create: {
    named: 'posted in',
    unnamed: 'posted in a department',
    icon: MessageSquareText,
    mark: 'add',
  },
  department_reply_create: {
    named: 'replied in',
    unnamed: 'replied in a department',
    icon: MessageCircle,
    mark: 'add',
  },
  department_event_delete: {
    named: 'deleted an event in',
    unnamed: 'deleted a department event',
    icon: CalendarDays,
    mark: 'remove',
  },
  group_post_create: {
    named: 'posted in',
    unnamed: 'posted in a group',
    icon: MessageSquareText,
    mark: 'add',
  },
  group_reply_create: {
    named: 'replied in',
    unnamed: 'replied in a group',
    icon: MessageCircle,
    mark: 'add',
  },
  group_event_delete: {
    named: 'deleted an event in',
    unnamed: 'deleted a group event',
    icon: CalendarDays,
    mark: 'remove',
  },
  feed_comment_create: {
    named: 'commented on a post',
    unnamed: 'commented on a post',
    icon: MessageCircle,
    mark: 'add',
  },
  feed_reaction: {
    named: 'reacted to a post',
    unnamed: 'reacted to a post',
    icon: Heart,
    mark: 'add',
  },
  feed_reaction_remove: {
    named: 'took back a reaction',
    unnamed: 'took back a reaction',
    icon: Heart,
    mark: 'remove',
  },
  comment_reaction: {
    named: 'reacted to a comment',
    unnamed: 'reacted to a comment',
    icon: Heart,
    mark: 'add',
  },
  comment_reaction_remove: {
    named: 'took back a reaction to a comment',
    unnamed: 'took back a reaction to a comment',
    icon: Heart,
    mark: 'remove',
  },
  testimony_reaction: {
    named: 'reacted to a testimony',
    unnamed: 'reacted to a testimony',
    icon: Heart,
    mark: 'add',
  },
  testimony_reaction_remove: {
    named: 'took back a reaction to a testimony',
    unnamed: 'took back a reaction to a testimony',
    icon: Heart,
    mark: 'remove',
  },
  prayer_pray: {
    named: 'prayed for a request',
    unnamed: 'prayed for a request',
    icon: HandHeart,
    mark: 'add',
  },
  prayer_unpray: {
    named: 'unmarked a prayer',
    unnamed: 'unmarked a prayer',
    icon: HandHeart,
    mark: 'remove',
  },
  help_offer_create: {
    named: 'offered help:',
    unnamed: 'offered help in the Help Bank',
    icon: HandHelping,
    mark: 'add',
  },
  help_offer_update: {
    named: 'updated their Help Bank offer',
    unnamed: 'updated a Help Bank offer',
    icon: HandHelping,
    mark: 'edit',
  },
  help_offer_close: {
    named: 'closed their Help Bank offer',
    unnamed: 'closed a Help Bank offer',
    icon: HandHelping,
    mark: 'remove',
  },
  help_offer_interest: {
    named: 'showed interest in a Help Bank offer',
    unnamed: 'showed interest in a Help Bank offer',
    icon: HandHelping,
    mark: 'add',
  },
  help_offer_withdraw: {
    named: 'withdrew interest in a Help Bank offer',
    unnamed: 'withdrew interest in a Help Bank offer',
    icon: HandHelping,
    mark: 'remove',
  },
  help_request_create: {
    named: 'asked for help in the Help Bank',
    unnamed: 'asked for help in the Help Bank',
    icon: HandHelping,
    mark: 'add',
  },
  help_offer_review: {
    named: 'reviewed a Help Bank offer',
    unnamed: 'reviewed a Help Bank offer',
    icon: HandHelping,
    mark: 'edit',
  },
  help_request_review: {
    named: 'reviewed a request for help',
    unnamed: 'reviewed a request for help',
    icon: HandHelping,
    mark: 'edit',
  },
  trivia_answer: {
    named: 'played today’s trivia',
    unnamed: 'played today’s trivia',
    icon: Sparkles,
    mark: 'add',
  },
  lesson_quiz_attempt: {
    named: 'took a lesson quiz',
    unnamed: 'took a lesson quiz',
    icon: BookOpen,
    mark: 'add',
  },
};

export const MARKS: Record<Mark, { icon: LucideIcon; label: string }> = {
  add: { icon: Plus, label: 'Added' },
  edit: { icon: Pencil, label: 'Changed' },
  remove: { icon: Minus, label: 'Removed' },
  approve: { icon: Check, label: 'Approved' },
  decline: { icon: X, label: 'Declined' },
  in: { icon: ArrowUpRight, label: 'Signed in' },
  fail: { icon: X, label: 'Failed' },
  view: { icon: Eye, label: 'Viewed' },
};

/** Actions about the person themselves, where the target adds nothing. */
export const SELF = new Set([
  'login',
  'logout',
  'password_change',
  'password_reset',
  'member_profile_update',
  'testimony_submit',
  'signup',
  'signup_google',
  'email_verified',
  'signup_complete',
  'password_reset_request',
  'onboarding_complete',
  'profile_photo_update',
  'profile_photo_remove',
  'member_email_preferences_update',
  'calendar_feed_reset',
  'feed_reaction',
  'feed_reaction_remove',
  'comment_reaction',
  'comment_reaction_remove',
  'testimony_reaction',
  'testimony_reaction_remove',
  'prayer_pray',
  'prayer_unpray',
  'trivia_answer',
  'lesson_quiz_attempt',
  'feed_comment_create',
  'help_offer_update',
  'help_offer_close',
  'help_offer_interest',
  'help_offer_withdraw',
  'help_request_create',
]);

export function guess(action: string): {
  named: string;
  unnamed: string;
  icon: LucideIcon;
  mark: Mark;
} {
  const words = action.replace(/_/g, ' ');
  const mark: Mark = /delete|remove|archive/.test(action)
    ? 'remove'
    : /create|add|submit/.test(action)
      ? 'add'
      : /approve|publish/.test(action)
        ? 'approve'
        : /reject|decline/.test(action)
          ? 'decline'
          : 'edit';
  return { named: words, unnamed: words, icon: Settings, mark };
}

export type ActivityItem = {
  id: string;
  action: string;
  actor: string;
  target?: string | null;
  createdAt: string;
  href?: string;
  userId?: string;
};

/** Where each part of the app is, in words. */
const PAGES: Record<string, string> = {
  '': 'the home page',
  feed: 'the feed',
  people: 'People',
  groups: 'Groups',
  departments: 'Departments',
  fellowships: 'House fellowships',
  events: 'Events',
  calendar: 'the calendar',
  announcements: 'Announcements',
  'prayer-wall': 'the prayer wall',
  celebrations: 'Celebrations',
  'help-bank': 'the Help Bank',
  give: 'Giving',
  profile: 'their profile',
  notifications: 'notifications',
  bible: 'the Bible',
  trivia: 'trivia',
  ask: 'Ask the pastor',
  'question-bank': 'the question bank',
  testimony: 'Share a testimony',
  counselling: 'counselling',
  feedback: 'feedback',
  'recognition-feedback': 'recognition feedback',
  recognitions: 'a recognition',
  'fellowship-manual': 'the fellowship manual',
  'sunday-school': 'Sunday school',
  members: 'Members',
  'new-members': 'New members',
  access: 'Access',
  audit: 'the audit log',
  'church-settings': 'church settings',
  'email-settings': 'email settings',
  livestream: 'livestream settings',
  homepage: 'the homepage settings',
  newsletter: 'the newsletter',
  bulletins: 'bulletins',
  testimonies: 'testimonies',
  quizzes: 'quizzes',
};

const unslug = (value: string) => {
  try {
    return decodeURIComponent(value).replace(/[-_]+/g, ' ');
  } catch {
    return value;
  }
};

/** "/portal/departments/choir" → "the choir page in Departments"; "/admin/members" → "Admin: Members". */
export function pageName(path: string) {
  const parts = path.split('/').filter(Boolean);
  const admin = parts[0] === 'admin';
  if (parts[0] === 'portal' || admin) parts.shift();
  const section = PAGES[parts[0] ?? ''] ?? unslug(parts[0] ?? '');
  const name =
    parts.length > 1 && !['offer', 'request', 'activity', 'manual'].includes(parts[1])
      ? `the ${unslug(parts[1])} page in ${section}`
      : section;
  return admin ? `Admin: ${parts.length ? name : 'the overview'}` : name;
}

/** What an action is called on its own, for filters: "Asked to join a department". */
export function actionName(action: string) {
  const words = (ACTIONS[action] ?? guess(action)).unnamed;
  return words.charAt(0).toUpperCase() + words.slice(1);
}
