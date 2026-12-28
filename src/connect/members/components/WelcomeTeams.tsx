import { HandHeart, Home } from 'lucide-react';
import { Loading } from '../../../common/components/Loading';
import { meetingDay } from '../../../common/fellowships/format';
import type { WelcomeState } from '../useWelcome';
import { WelcomeChoice } from './WelcomeChoice';
import { WelcomeSection } from './WelcomeSection';
import { EmptyState } from '../../../common/components/StateMessage';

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

/** Picking one house fellowship to ask to join; its leader confirms them. */
export function WelcomeFellowships({ welcome }: { welcome: WelcomeState }) {
  const { fellowships, fellowship, busy } = welcome;
  return (
    <WelcomeSection
      id="welcome-fellowship-title"
      icon={Home}
      title="Would you like to join a house fellowship?"
      intro="House fellowships meet in homes during the week to pray, study the Bible and look out for each other. Pick one near you and its leader will confirm you."
    >
      {welcome.fellowshipsFailed ? (
        <p role="alert" className="welcome-serve-wide">
          House fellowships couldn&rsquo;t be loaded. You can ask to join one later from House
          fellowships.
        </p>
      ) : !fellowships ? (
        <div className="welcome-serve-wide">
          <Loading>Loading house fellowships…</Loading>
        </div>
      ) : fellowships.length === 0 ? (
        <EmptyState size="inline">There are no house fellowships to join yet.</EmptyState>
      ) : (
        <ul className="welcome-departments welcome-serve-wide">
          {fellowships.map((item) => (
            <WelcomeChoice
              key={item.id}
              team={{ id: item.id, name: item.name, tagline: item.area, image: null, hue: null }}
              note={`${item.area} · ${meetingDay(item.meetingDayOfWeek)}s`}
              on={fellowship === item.id}
              busy={busy}
              onToggle={() => welcome.pickFellowship(item.id)}
            />
          ))}
        </ul>
      )}
      {fellowships && fellowships.length > 0 && (
        <p className="welcome-serve-wide welcome-serve-note">
          You can belong to one house fellowship. Picking another changes your choice.
        </p>
      )}
    </WelcomeSection>
  );
}
