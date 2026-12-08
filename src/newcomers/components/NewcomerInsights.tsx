import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarList } from '../../components/Charts';
import { StackedColumns } from '../../components/StackedColumns';
import { getNewcomerInsights, interestLabel } from '../api/newcomers';

const series = [
  { key: 'joined' as const, label: 'Joined', color: '#0f8a6a' },
  { key: 'following' as const, label: 'Still being followed up', color: '#e09a1e' },
];
const monthLabel = (month: string) =>
  new Intl.DateTimeFormat('en-GB', { month: 'short' }).format(new Date(`${month}-01T12:00:00`));
const percent = (value: number) => `${Math.round(value * 100)}%`;

/** How the church is doing at welcoming people, for the follow-up team. */
export function NewcomerInsights() {
  // The list still works without insights, so a failure just hides them.
  const { data } = useQuery({ queryKey: ['newcomers', 'insights'], queryFn: getNewcomerInsights });
  const [open, setOpen] = useState(true);
  if (!data || data.total === 0) return null;
  return (
    <details
      className="newcomer-insights"
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>
        <h2>Insights</h2>
        <span>Last six months</span>
      </summary>
      <div className="newcomer-insight-tiles">
        <div>
          <strong>{data.total}</strong>
          <span>New members in total</span>
        </div>
        <div>
          <strong>{percent(data.contactedRate)}</strong>
          <span>Contacted so far</span>
        </div>
        <div>
          <strong>{percent(data.joinedRate)}</strong>
          <span>Went on to join</span>
        </div>
        <div className={data.waitingForVisit ? 'is-alert' : undefined}>
          <strong>{data.waitingForVisit}</strong>
          <span>Waiting for a call or visit</span>
        </div>
        <div>
          <strong>{data.withAccounts}</strong>
          <span>With an Oasis Connect account</span>
        </div>
      </div>
      <div className="newcomer-insight-charts">
        <section>
          <StackedColumns
            title="New members by month"
            data={data.months.map((month) => ({
              weekStart: month.month,
              joined: month.joined,
              following: Math.max(0, month.arrived - month.joined),
            }))}
            series={series}
            labelFor={monthLabel}
          />
        </section>
        <section>
          <h3>How they heard about us</h3>
          <BarList
            label="How new members heard about us"
            emptyText="Not answered yet."
            items={data.heardFrom
              .slice(0, 6)
              .map((item) => ({ label: item.label, value: item.count }))}
          />
        </section>
        <section>
          <h3>What they’re interested in</h3>
          <BarList
            label="New members' interests"
            emptyText="No interests chosen yet."
            items={data.interests
              .slice(0, 6)
              .map((item) => ({ label: interestLabel(item.interest), value: item.count }))}
          />
        </section>
      </div>
    </details>
  );
}
