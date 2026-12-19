import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { WelcomeState } from '../useWelcome';
import { type AboutForm, aboutDefaults, aboutSchema } from '../welcomeAbout';
import { WelcomeAboutYou } from './WelcomeAboutYou';
import { ProfilePhoto } from './ProfilePhoto';

/** The first welcome tab: their photo, gender, date of birth and emails. It can't be skipped. */
export function WelcomeAboutStep({
  welcome,
  owner,
  onSaved,
}: {
  welcome: WelcomeState;
  owner: boolean;
  onSaved: () => void;
}) {
  const { me, busy, emails } = welcome;
  const form = useForm<AboutForm>({
    resolver: zodResolver(aboutSchema),
    defaultValues: aboutDefaults(me),
  });
  const { reset } = form;
  // Fill in what's already on their profile if it loads again.
  useEffect(() => {
    if (me !== undefined) reset(aboutDefaults(me));
  }, [me, reset]);

  const save = form.handleSubmit(async (about) => {
    if (await welcome.saveAbout(about)) onSaved();
  });

  return (
    <form
      // The owner has no tabs: only this one.
      {...(owner
        ? {}
        : {
            id: 'welcome-panel-profile',
            role: 'tabpanel',
            'aria-labelledby': 'welcome-tab-profile',
          })}
      noValidate
      onSubmit={(event) => {
        void save(event);
      }}
    >
      <ProfilePhoto />

      <WelcomeAboutYou form={form} member={me} busy={busy} />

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
        <button className="btn" type="submit" disabled={busy}>
          {busy ? 'Saving…' : owner ? 'Save and finish' : 'Save and continue'}
        </button>
      </footer>
    </form>
  );
}
