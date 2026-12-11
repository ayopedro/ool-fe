import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { AdminDashboard } from '../../dashboard';
import { OverviewPanel } from './OverviewPanel';

/** Queues waiting on the signed-in admin. */
export function AttentionPanel({ items }: { items: AdminDashboard['attention'] }) {
  return (
    <OverviewPanel
      id="attention-title"
      title="Needs attention"
      subtitle="Waiting on you and your team"
    >
      {items.length === 0 ? (
        <p className="chart-empty">Nothing in your areas right now.</p>
      ) : (
        <ul className="overview-attention">
          {items.map((item) => (
            <li key={item.key}>
              <Link to={item.href}>
                <span className={`overview-count${item.count ? ' has-items' : ''}`}>
                  {item.count}
                </span>
                <span>{item.label}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </OverviewPanel>
  );
}
