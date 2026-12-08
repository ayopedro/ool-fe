import type { ReactNode } from 'react';
import type { TeamTab } from './TeamMembers';

/** The panel under a team's tabs. */
export function TeamPanel({
  tab,
  className = 'dept-wall-panel',
  children,
}: {
  tab: TeamTab;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={className}
      id="team-panel"
      role="tabpanel"
      aria-labelledby={`team-tab-${tab}`}
    >
      {children}
    </section>
  );
}
