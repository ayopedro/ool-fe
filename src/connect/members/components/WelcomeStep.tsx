import { useWelcome } from '../useWelcome';
import { ProfilePhoto } from './ProfilePhoto';
import { WelcomeDepartments, WelcomeGroups } from './WelcomeTeams';
import './WelcomeStep.css';

/**
 * Shown once, the first time someone opens Oasis Connect: a photo, the departments they serve
 * in and the groups they'd like to be part of. Each department they pick asks its leader to
 * confirm them, which makes them a worker; open groups they join straight away, and groups that
 * need approval send a request.
 */
export function WelcomeStep() {
  const welcome = useWelcome();
  const { user, busy, emails } = welcome;
  if (!user?.profile) return null;
  // The account owner is already in every department and group, so there's nothing to ask.
  const owner = user.isSuperAdmin === true;
  const picked = welcome.chosen.length + welcome.chosenGroups.length;

  return (
    <div className="welcome-step">
      <header className="welcome-step-head">
        <p className="welcome-step-eyebrow">Welcome</p>
        <h1>Welcome to Oasis Connect, {user.profile.firstName}!</h1>
        <p>
          {owner
            ? 'Add a photo so the church family can recognise you. You can change it later.'
            : 'A few quick things so the church family can find you. You can change them all later.'}
        </p>
      </header>

      <ProfilePhoto />

      {!owner && <WelcomeDepartments welcome={welcome} />}
      {!owner && <WelcomeGroups welcome={welcome} />}

      <label className="welcome-emails">
        <input
          type="checkbox"
          checked={emails}
          disabled={busy}
          onChange={(event) => welcome.setEmails(event.target.checked)}
        />
        <span>
          <strong>Email me a weekly summary and event reminders</strong>
          <small>
            What&rsquo;s on each week, and a reminder the day before events. You can change this any
            time in your profile.
          </small>
        </span>
      </label>

      <footer className="welcome-step-actions">
        <button
          className="btn"
          type="button"
          disabled={busy}
          onClick={() => {
            void welcome.finish(false);
          }}
        >
          {busy ? 'Saving…' : owner || picked ? 'Continue' : 'Not now. Continue'}
        </button>
        <button
          className="btn btn-ghost"
          type="button"
          disabled={busy}
          onClick={() => {
            void welcome.finish(true);
          }}
        >
          Skip for now
        </button>
      </footer>
    </div>
  );
}
