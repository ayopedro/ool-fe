import { ArrowUpRight, Check, Eye, Minus, Pencil, Plus, Settings, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ActionWording } from './actions/action.ts';
import { accountActions } from './actions/accountActions.ts';
import { contentActions } from './actions/contentActions.ts';
import { teamActions } from './actions/teamActions.ts';
import { memberActions } from './actions/memberActions.ts';

export type Mark = 'add' | 'edit' | 'remove' | 'approve' | 'decline' | 'in' | 'fail' | 'view';

/** How each recorded action reads, by its key in the activity log. */
export const ACTIONS: Record<string, ActionWording> = {
  ...accountActions,
  ...teamActions,
  ...contentActions,
  ...memberActions,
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
  'help_bank_terms_accept',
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

/** What an action is called on its own, for filters: "Asked to join a department". */
export function actionName(action: string) {
  const words = (ACTIONS[action] ?? guess(action)).unnamed;
  return words.charAt(0).toUpperCase() + words.slice(1);
}
