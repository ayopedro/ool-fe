import { useState } from 'react';
import { Loading } from '../../../common/components/Loading';
import { useWelcome } from '../useWelcome';
import { needsAbout } from '../welcomeAbout';
import { WelcomeAboutStep } from './WelcomeAboutStep';
import { WelcomeTabs, type WelcomeTab } from './WelcomeTabs';
import { WelcomeTeamsStep } from './WelcomeTeamsStep';
import './WelcomeStep.css';

/**
 * Shown the first time someone opens Oasis Connect, as two tabs. Profile first: a photo, gender
 * and date of birth (both required) and emails, saved with its own button. Then the departments
 * they serve in and a house fellowship to join, which they can skip; that tab opens once the
 * profile is saved. The account owner is already in every department, so they only see Profile.
 */
export function WelcomeStep() {
  const welcome = useWelcome();
  const { user, me } = welcome;
  const [tab, setTab] = useState<WelcomeTab | null>(null);
  if (!user?.profile) return null;
  if (welcome.meLoading) return <Loading>Loading your profile…</Loading>;
  const owner = user.isSuperAdmin === true;
  // Someone who saved their profile before leaving carries on from the second tab.
  const profileSaved = Boolean(me && !needsAbout(me));
  const current = owner ? 'profile' : (tab ?? (profileSaved ? 'teams' : 'profile'));

  return (
    <div className="welcome-step">
      <header className="welcome-step-head">
        <p className="welcome-step-eyebrow">Welcome</p>
        <h1>Welcome to Oasis Connect, {user.profile.firstName}!</h1>
        <p>A few quick things so the church family can find you.</p>
      </header>

      {!owner && (
        <WelcomeTabs
          current={current}
          teamsOpen={profileSaved}
          busy={welcome.busy}
          onPick={setTab}
        />
      )}

      {current === 'profile' ? (
        <WelcomeAboutStep
          welcome={welcome}
          owner={owner}
          onSaved={() => (owner ? void welcome.finish(true) : setTab('teams'))}
        />
      ) : (
        <WelcomeTeamsStep welcome={welcome} />
      )}
    </div>
  );
}
