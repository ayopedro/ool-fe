import type { WelcomeState } from '../useWelcome';
import { WelcomeDepartments, WelcomeFellowships } from './WelcomeTeams';

/** The second welcome tab: departments they serve in and a house fellowship. Both optional. */
export function WelcomeTeamsStep({ welcome }: { welcome: WelcomeState }) {
  const { busy } = welcome;
  const picked = welcome.chosen.length + (welcome.fellowship ? 1 : 0);

  return (
    <div id="welcome-panel-teams" role="tabpanel" aria-labelledby="welcome-tab-teams">
      <p className="welcome-tab-intro">
        Tell us where you serve and find a house fellowship near you. You can skip this and do it
        later.
      </p>

      <WelcomeDepartments welcome={welcome} />
      <WelcomeFellowships welcome={welcome} />

      <footer className="welcome-step-actions">
        <button
          className="btn"
          type="button"
          disabled={busy}
          onClick={() => {
            void welcome.finish(false);
          }}
        >
          {busy ? 'Saving…' : picked ? 'Send and finish' : 'Finish'}
        </button>
        {picked > 0 && (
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
        )}
      </footer>
    </div>
  );
}
