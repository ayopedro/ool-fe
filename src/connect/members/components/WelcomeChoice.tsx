import { Check } from 'lucide-react';
import { GroupCover } from '../../../common/groups/components/GroupCard';
import type { WelcomeDepartment } from '../useWelcome';

type Props = {
  team: WelcomeDepartment;
  /** Shown under the name. */
  note: string;
  on: boolean;
  busy: boolean;
  onToggle: () => void;
};

/** A department or group to pick on the welcome step. */
export function WelcomeChoice({ team, note, on, busy, onToggle }: Props) {
  return (
    <li>
      <button type="button" aria-pressed={on} disabled={busy} onClick={onToggle}>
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
        <span>
          <strong>{team.name}</strong>
          {note && <small>{note}</small>}
        </span>
        <span className="welcome-department-check" aria-hidden="true">
          {on && <Check size={15} strokeWidth={3} />}
        </span>
      </button>
    </li>
  );
}
