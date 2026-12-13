import { BarList, SegmentedBar } from '../../../components/Charts';
import type { AdminDashboard } from '../../dashboard';
import { ageLabels, ageOrder, genderLabels } from '../../dashboardFormat';
import { OverviewPanel } from './OverviewPanel';

type Members = NonNullable<AdminDashboard['members']>;

/** Account status and how recently members signed in. */
export function MembershipPanel({ members }: { members: Members }) {
  return (
    <OverviewPanel id="membership-title" title="Membership" subtitle="Account status">
      <SegmentedBar
        label="Membership status"
        parts={[
          { label: 'Active', value: members.active, color: '#0d7f62', ink: 'light' },
          { label: 'Inactive', value: members.inactive, color: '#cbc3d0', ink: 'dark' },
          { label: 'Suspended', value: members.suspended, color: '#c4314b', ink: 'light' },
        ]}
      />
      <h3 className="overview-subhead">Last signed in</h3>
      <BarList
        label="Members by last sign-in"
        emptyText="No sign-ins yet."
        items={[
          { label: 'This week', value: members.lastSeen.week },
          { label: 'This month', value: members.lastSeen.month },
          { label: '1–3 months', value: members.lastSeen.quarter },
          { label: 'Over 3 months', value: members.lastSeen.older },
          { label: 'Never', value: members.lastSeen.never },
        ]}
      />
    </OverviewPanel>
  );
}

/** Members by gender and age band. */
export function WhoWeArePanel({ members }: { members: Members }) {
  return (
    <OverviewPanel
      id="people-title"
      title="Who we are"
      subtitle="Age bands include only members who share them"
    >
      <h3 className="overview-subhead">Gender</h3>
      <BarList
        label="Members by gender"
        emptyText="No gender data yet."
        items={[...members.gender]
          .sort((a, b) => b._count._all - a._count._all)
          .map((item) => ({
            label: genderLabels[item.gender] ?? item.gender,
            value: item._count._all,
          }))}
      />
      <h3 className="overview-subhead">Age</h3>
      <BarList
        label="Members by age band"
        emptyText="No dates of birth added yet."
        items={ageOrder.map((band) => ({
          label: ageLabels[band],
          value: members.ageBands.find((item) => item.ageBand === band)?._count._all ?? 0,
        }))}
      />
    </OverviewPanel>
  );
}
