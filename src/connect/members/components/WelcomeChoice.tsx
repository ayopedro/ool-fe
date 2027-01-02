import { Check, type LucideIcon } from 'lucide-react';
import type { WelcomeDepartment } from '../useWelcome';

type Props = {
  team: WelcomeDepartment;
  /** Shown under the name. */
  note: string;
  on: boolean;
  busy: boolean;
  onToggle: () => void;
  /** One icon for each kind (department, house fellowship, group), tinted in the choice's hue. */
  icon: LucideIcon;
};

/** The choice's hue, or one picked from its name when it has none. */
function hueOf(team: WelcomeDepartment) {
  const hue = Number.parseInt(team.hue ?? '', 10);
  if (Number.isFinite(hue)) return hue;
  let hash = 0;
  for (const char of team.name) hash = (hash * 31 + char.charCodeAt(0)) % 360;
  return hash;
}

/** A department, house fellowship or group to pick on the welcome step. */
export function WelcomeChoice({ team, note, on, busy, onToggle, icon: Icon }: Props) {
  const hue = hueOf(team);
  return (
    <li>
      <button type="button" aria-pressed={on} disabled={busy} onClick={onToggle}>
        <span
          className="welcome-team-icon"
          style={{ background: `hsl(${hue} 45% 92%)`, color: `hsl(${hue} 50% 32%)` }}
          aria-hidden="true"
        >
          <Icon size={20} />
        </span>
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
