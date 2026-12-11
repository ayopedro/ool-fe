import { AlertTriangle, KeyRound, LogIn, LogOut, Mail, UserPlus } from 'lucide-react';
import { action } from './action.ts';

/** Signing up, signing in and out, and passwords. */
export const accountActions = {
  login: action('signed in', LogIn, 'in'),
  password_change: action('changed their password', KeyRound, 'edit'),
  password_reset: action('reset their password', KeyRound, 'edit'),
  logout: action('signed out', LogOut, 'remove'),
  signup: action('started signing up', UserPlus, 'add'),
  signup_google: action('signed up with Google', UserPlus, 'add'),
  email_verified: action('confirmed their email address', Mail, 'approve'),
  signup_complete: action('set a password and finished signing up', KeyRound, 'approve'),
  login_failed: action('couldn’t sign in:', AlertTriangle, 'fail', 'couldn’t sign in'),
  code_failed: action(
    'entered a wrong or expired code:',
    AlertTriangle,
    'fail',
    'entered a wrong or expired code',
  ),
  password_reset_request: action('asked to reset their password', KeyRound, 'edit'),
};
