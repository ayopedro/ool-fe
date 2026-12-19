import { Check } from 'lucide-react';

export type WelcomeTab = 'profile' | 'teams';

const TABS: { id: WelcomeTab; label: string }[] = [
  { id: 'profile', label: 'Profile' },
  { id: 'teams', label: 'Departments and fellowship' },
];

/** The welcome step's two tabs. The second opens once their profile is saved. */
export function WelcomeTabs({
  current,
  teamsOpen,
  busy,
  onPick,
}: {
  current: WelcomeTab;
  teamsOpen: boolean;
  busy: boolean;
  onPick: (tab: WelcomeTab) => void;
}) {
  return (
    <div className="welcome-tabs" role="tablist" aria-label="Setting up your profile">
      {TABS.map((tab, index) => {
        const locked = tab.id === 'teams' && !teamsOpen;
        const done = tab.id === 'profile' && teamsOpen;
        return (
          <button
            key={tab.id}
            id={`welcome-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={current === tab.id}
            aria-controls={`welcome-panel-${tab.id}`}
            disabled={locked || busy}
            title={locked ? 'Save your profile first' : undefined}
            onClick={() => onPick(tab.id)}
          >
            <span className="welcome-tab-number" aria-hidden="true">
              {done ? <Check size={14} strokeWidth={3} /> : index + 1}
            </span>
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
