import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '../../../common/auth/useAuth';
import { errorMessage } from '../../../common/lib/errors';
import type { OwnMember } from '../../../common/members/types';
import { type AboutForm, aboutChanges, aboutDefaults, aboutSchema } from '../welcomeAbout';
import { WelcomeAboutYou } from './WelcomeAboutYou';
import './WelcomeStep.css';

/**
 * Asks members who set up their profile before gender and date of birth were required to add
 * them before carrying on. Sharing their birthday stays off unless they tick it. The same step as
 * in the app.
 */
export function AboutYouStep({ member }: { member: OwnMember }) {
  const { request, logout } = useAuth();
  const queries = useQueryClient();
  const [busy, setBusy] = useState(false);
  const form = useForm<AboutForm>({
    resolver: zodResolver(aboutSchema),
    defaultValues: aboutDefaults(member),
  });

  const save = form.handleSubmit(async (values) => {
    setBusy(true);
    try {
      await request('members/me', 'PATCH', aboutChanges(values, member));
      await queries.invalidateQueries({ queryKey: ['members', 'me'] });
    } catch (failure) {
      toast.error(errorMessage(failure, 'Something went wrong. Please try again.'));
    } finally {
      setBusy(false);
    }
  });

  return (
    <form
      className="welcome-step"
      noValidate
      onSubmit={(event) => {
        void save(event);
      }}
    >
      <header className="welcome-step-head">
        <p className="welcome-step-eyebrow">Before you carry on</p>
        <h1>A little more about you</h1>
        <p>We now ask everyone for their gender and date of birth. It only takes a moment.</p>
      </header>

      <WelcomeAboutYou form={form} member={member} busy={busy} />

      <footer className="welcome-step-actions">
        <button className="btn" type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Save and continue'}
        </button>
        <button
          className="btn btn-ghost"
          type="button"
          disabled={busy}
          onClick={() => {
            void logout();
          }}
        >
          Sign out
        </button>
      </footer>
    </form>
  );
}
