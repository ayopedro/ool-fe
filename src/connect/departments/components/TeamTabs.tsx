import type { Team } from '../useTeam';

/** The tabs between a team's wall, calendar, rota and members. */
export function TeamTabs({ team }: { team: Team }) {
  return (
    <div className="dept-wall-tabs" role="tablist" aria-label={team.name}>
      {team.tabs.map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          type="button"
          role="tab"
          id={`team-tab-${key}`}
          aria-controls="team-panel"
          aria-label={label}
          title={label}
          aria-selected={team.activeTab === key}
          onClick={() => {
            team.setTab(key);
            if (key !== 'rota' && team.action === 'rota') team.setAction(null);
          }}
        >
          <Icon size={15} aria-hidden="true" />
          <span className="dept-wall-tab-label">{label}</span>
        </button>
      ))}
    </div>
  );
}
