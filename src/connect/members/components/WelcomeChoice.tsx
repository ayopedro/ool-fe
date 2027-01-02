import { Building2, Check } from 'lucide-react';
import { GroupCover } from '../../../common/groups/components/GroupCard';
import type { WelcomeDepartment } from '../useWelcome';

type Props = {
  team: WelcomeDepartment;
  /** Shown under the name. */
  note: string;
  on: boolean;
  busy: boolean;
  onToggle: () => void;
  /** Departments all show the same department icon, each in its own hue. */
  department?: boolean;
};

/** The department's hue, or one picked from its name when it has none. */
function hueOf(team: WelcomeDepartment) {
  const hue = Number.parseInt(team.hue ?? '', 10);
  if (Number.isFinite(hue)) return hue;
  let hash = 0;
  for (const char of team.name) hash = (hash * 31 + char.charCodeAt(0)) % 360;
  return hash;
}

/** A department or group to pick on the welcome step. */
export function WelcomeChoice({ team, note, on, busy, onToggle, department = false }: Props) {
  const hue = hueOf(team);
  return (
    <li>
      <button type="button" aria-pressed={on} disabled={busy} onClick={onToggle}>
        {department ? (
          <span
            className="welcome-team-icon"
            style={{ background: `hsl(${hue} 45% 92%)`, color: `hsl(${hue} 50% 32%)` }}
            aria-hidden="true"
          >
            <Building2 size={20} />
          </span>
        ) : (
          <GroupCover
            group={{
              id: team.id,
              name: team.name,
              tagline: team.tagline,
              image: team.image ?? '',
              hue: team.hue ?? '',
            }}
            className="welcome-department-cover"
          />
        )}
        <span className="welcome-choice-text">
          <strong>{team.name}</strong>
          {note && <small>{note}</small>}
        </span>
        <span className="welcome-department-check" aria-hidden="true">
          {on && <Check size={12} strokeWidth={3} />}
        </span>
      </button>
    </li>
  );
}
