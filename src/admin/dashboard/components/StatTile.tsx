import { Users } from 'lucide-react';

export function StatTile({
  label,
  value,
  note,
  icon: Icon,
  hero = false,
  meter,
  alert = false,
}: {
  label: string;
  value: number | string;
  note?: string;
  icon: typeof Users;
  hero?: boolean;
  meter?: number;
  alert?: boolean;
}) {
  return (
    <article className={`overview-stat${hero ? ' is-hero' : ''}${alert ? ' is-alert' : ''}`}>
      <span className="overview-stat-top">
        <span className="overview-stat-icon" aria-hidden="true">
          <Icon size={18} />
        </span>
        <span className="overview-stat-label">{label}</span>
      </span>
      <strong>{typeof value === 'number' ? value.toLocaleString() : value}</strong>
      {meter !== undefined && (
        <span className="overview-meter" aria-hidden="true">
          <span style={{ width: `${Math.min(100, Math.max(0, meter))}%` }} />
        </span>
      )}
      {note && <small>{note}</small>}
    </article>
  );
}
