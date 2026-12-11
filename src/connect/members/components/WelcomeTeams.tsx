import { HandHeart, Users } from 'lucide-react';
import { Loading } from '../../../common/components/Loading';
import type { WelcomeState } from '../useWelcome';
import { WelcomeChoice } from './WelcomeChoice';
import { WelcomeSection } from './WelcomeSection';

/** Picking the departments they serve in; each leader confirms them. */
export function WelcomeDepartments({ welcome }: { welcome: WelcomeState }) {
  const { departments, chosen, busy } = welcome;
  return (
    <WelcomeSection
      id="welcome-serve-title"
      icon={HandHeart}
      title="Do you serve in a department?"
      intro="Pick every department you serve in at Oasis of Life. Each leader will confirm you, and you&rsquo;ll get a notification when they do."
    >
      {welcome.departmentsFailed ? (
        <p role="alert" className="welcome-serve-wide">
          Departments couldn&rsquo;t be loaded. You can ask to join them later from Departments.
        </p>
      ) : !departments ? (
        <div className="welcome-serve-wide">
          <Loading>Loading departments…</Loading>
        </div>
      ) : (
        <ul className="welcome-departments welcome-serve-wide">
          {departments.map((department) => (
            <WelcomeChoice
              key={department.id}
              team={department}
              note={department.tagline}
              on={chosen.includes(department.id)}
              busy={busy}
              onToggle={() => welcome.toggle(department.id)}
            />
          ))}
        </ul>
      )}
    </WelcomeSection>
  );
}

/** Picking groups to join; open ones straight away, others ask the leader. */
export function WelcomeGroups({ welcome }: { welcome: WelcomeState }) {
  const { joinable, chosenGroups, busy } = welcome;
  return (
    <WelcomeSection
      id="welcome-groups-title"
      icon={Users}
      title="Would you like to join a group?"
      intro="Groups are where friendships grow: fellowships, clubs and forums. Open groups you join straight away; others ask their leader first."
    >
      {welcome.groupsFailed ? (
        <p role="alert" className="welcome-serve-wide">
          Groups couldn&rsquo;t be loaded. You can join them later from Groups.
        </p>
      ) : !joinable ? (
        <div className="welcome-serve-wide">
          <Loading>Loading groups…</Loading>
        </div>
      ) : joinable.length === 0 ? (
        <p className="welcome-serve-wide">
          There are no groups to join here yet. You&rsquo;ll find them all under Groups.
        </p>
      ) : (
        <ul className="welcome-departments welcome-serve-wide">
          {joinable.map((group) => (
            <WelcomeChoice
              key={group.id}
              team={group}
              note={group.access !== 'open' ? 'Asks the leader first' : group.tagline}
              on={chosenGroups.includes(group.id)}
              busy={busy}
              onToggle={() => welcome.toggleGroup(group.id)}
            />
          ))}
        </ul>
      )}
      {joinable && joinable.length > 0 && (
        <p className="welcome-serve-wide welcome-serve-note">
          Men&rsquo;s and women&rsquo;s groups, and groups for workers, are under Groups once your
          profile is set up.
        </p>
      )}
    </WelcomeSection>
  );
}
