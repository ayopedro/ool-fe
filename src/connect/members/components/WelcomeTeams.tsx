import { Check, UserRoundX } from 'lucide-react';
import { Loading } from '../../../common/components/Loading';
import { EmptyState, ErrorState } from '../../../common/components/StateMessage';
import { meetingDay } from '../../../common/fellowships/format';
import type { WelcomeState } from '../useWelcome';
import { joinMode } from '../../../common/content/groupAccess';
import { WelcomeChoice } from './WelcomeChoice';

/** Picking the departments they serve in; each leader confirms them. */
export function WelcomeDepartments({ welcome }: { welcome: WelcomeState }) {
  const { departments, chosen, busy } = welcome;
  if (welcome.departmentsFailed)
    return (
      <ErrorState title="Departments couldn’t be loaded" size="inline">
        You can ask to join them later from Departments.
      </ErrorState>
    );
  if (!departments) return <Loading>Loading departments…</Loading>;
  return (
    <ul className="welcome-departments">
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
      <li>
        <button
          type="button"
          aria-pressed={welcome.noDepartment}
          disabled={busy}
          onClick={welcome.toggleNoDepartment}
        >
          <span className="welcome-none-icon" aria-hidden="true">
            <UserRoundX size={20} />
          </span>
          <span>
            <strong>I’m not in a department</strong>
            <small>You can ask to join one later.</small>
          </span>
          <span className="welcome-department-check" aria-hidden="true">
            {welcome.noDepartment && <Check size={12} strokeWidth={3} />}
          </span>
        </button>
      </li>
    </ul>
  );
}

/** Picking one house fellowship to ask to join; its leader confirms them. */
export function WelcomeFellowships({ welcome }: { welcome: WelcomeState }) {
  const { fellowships, fellowship, busy } = welcome;
  if (welcome.fellowshipsFailed)
    return (
      <ErrorState title="House fellowships couldn’t be loaded" size="inline">
        You can ask to join one later from House fellowships.
      </ErrorState>
    );
  if (!fellowships) return <Loading>Loading house fellowships…</Loading>;
  if (fellowships.length === 0)
    return <EmptyState size="inline">There are no house fellowships to join yet.</EmptyState>;
  return (
    <ul className="welcome-departments">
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
  );
}

/** Picking groups to join; open groups take them straight away, others ask a leader. */
export function WelcomeGroups({
  welcome,
  gender,
}: {
  welcome: WelcomeState;
  gender: string | undefined;
}) {
  const { chosenGroups, busy } = welcome;
  if (welcome.groupsStatus === 'error')
    return (
      <ErrorState title="Groups couldn’t be loaded" size="inline" onRetry={welcome.retryGroups}>
        You can join them later from Groups.
      </ErrorState>
    );
  if (welcome.groupsStatus === 'loading') return <Loading>Loading groups…</Loading>;
  // Groups for men or for women are only offered to them.
  const groups = welcome.groups.filter((item) => !item.gender || item.gender === gender);
  if (groups.length === 0)
    return <EmptyState size="inline">There are no groups to join yet.</EmptyState>;
  return (
    <ul className="welcome-departments">
      {groups.map((item) => (
        <WelcomeChoice
          key={item.backendId}
          team={{
            id: item.backendId ?? item.id,
            name: item.name,
            tagline: item.tagline,
            image: item.image ?? null,
            hue: item.hue ?? null,
          }}
          note={
            joinMode(item.access) === 'open'
              ? `Open to join · ${item.tagline}`
              : joinMode(item.access) === 'none'
                ? `Ask a leader to join · ${item.tagline}`
                : item.tagline
          }
          on={chosenGroups.includes(item.backendId ?? '')}
          busy={busy || joinMode(item.access) === 'none'}
          onToggle={() => welcome.toggleGroup(item.backendId ?? '')}
        />
      ))}
    </ul>
  );
}
