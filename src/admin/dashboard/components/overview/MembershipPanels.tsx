import { BarList, SegmentedBar } from '../../../components/Charts';
import type { AdminDashboard } from '../../dashboard';
import { ageLabels, ageOrder, genderLabels } from '../../dashboardFormat';
import { PieChart, type PieSlice } from '../../../components/PieChart';
import { OverviewPanel } from './OverviewPanel';

type Colour = Pick<PieSlice, 'color' | 'ink'>;

const GENDER_COLORS: Record<string, Colour> = {
  FEMALE: { color: '#2f6fd6', ink: 'light' },
  MALE: { color: '#e08a1e', ink: 'dark' },
  UNSPECIFIED: { color: '#b7b0c0', ink: 'dark' },
};

/** Youngest lightest, oldest darkest: one blue ramp, in the order of `ageOrder`. */
const AGE_COLORS: Colour[] = [
  { color: '#8fb3e8', ink: 'dark' },
  { color: '#6f9ce0', ink: 'dark' },
  { color: '#4f84d6', ink: 'dark' },
  { color: '#3a6ec4', ink: 'light' },
  { color: '#2655a3', ink: 'light' },
  { color: '#173b75', ink: 'light' },
];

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
  const genders = ['FEMALE', 'MALE', 'UNSPECIFIED'];
  return (
    <OverviewPanel id="people-title" title="Who we are" subtitle="Members by gender and age">
      <h3 className="overview-subhead">Gender</h3>
      <PieChart
        label="Members by gender"
        emptyText="No gender data yet."
        slices={genders.map((gender) => ({
          label: genderLabels[gender],
          value: members.gender.find((item) => item.gender === gender)?._count._all ?? 0,
          ...GENDER_COLORS[gender],
        }))}
      />
      <h3 className="overview-subhead">Age</h3>
      <PieChart
        label="Members by age band"
        emptyText="No dates of birth added yet."
        slices={ageOrder.map((band, index) => ({
          label: ageLabels[band],
          value: members.ageBands.find((item) => item.ageBand === band)?._count._all ?? 0,
          ...AGE_COLORS[index],
        }))}
      />
    </OverviewPanel>
  );
}
