import type { Team } from '../useTeam';

/** The tabs between a team's wall, calendar, rota and members. */
export function TeamTabs({ team }: { team: Team }) {
  return (
    <div className="dept-wall-tabs" role="tablist" aria-label={team.name}>
      {team.tabs.map(({ key, label, icon: Icon, dot }) => (
        <button
          key={key}
          type="button"
          role="tab"
          id={`team-tab-${key}`}
          aria-controls="team-panel"
          aria-label={dot ? `${label}, ${dot} waiting` : label}
          title={label}
          aria-selected={team.activeTab === key}
          onClick={() => {
            team.setTab(key);
            if (key !== 'rota' && team.action === 'rota') team.setAction(null);
          }}
        >
          <Icon size={16} aria-hidden="true" />
          <span className="dept-wall-tab-label">{label}</span>
          {Boolean(dot) && <span className="dept-wall-tab-dot" aria-hidden="true" />}
        </button>
      ))}
    </div>
  );
}
