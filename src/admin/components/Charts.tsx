import './Charts.css';
import { EmptyState } from '../../common/components/StateMessage';

/** Ranked or ordered horizontal bars in one hue, each labelled with its value. */
export function BarList({
  items,
  label,
  emptyText,
}: {
  items: { label: string; value: number }[];
  label: string;
  emptyText: string;
}) {
  const max = Math.max(1, ...items.map((item) => item.value));
  const total = items.reduce((sum, item) => sum + item.value, 0);
  if (total === 0) return <EmptyState size="inline">{emptyText}</EmptyState>;
  return (
    <ul className="bar-list" aria-label={label}>
      {items.map((item) => (
        <li
          key={item.label}
          title={`${item.label}: ${item.value} (${Math.round((item.value / total) * 100)}%)`}
        >
          <span className="bar-list-label">{item.label}</span>
          <span className="bar-list-track" aria-hidden="true">
            <span style={{ width: `${(item.value / max) * 100}%` }} />
          </span>
          <span className="bar-list-value">{item.value.toLocaleString()}</span>
        </li>
      ))}
    </ul>
  );
}

/** One whole split into a few parts: tall segmented bar with a legend. */
export function SegmentedBar({
  parts,
  label,
}: {
  parts: {
    label: string;
    value: number;
    color: string;
    ink: 'light' | 'dark';
  }[];
  label: string;
}) {
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  if (total === 0) return <EmptyState size="inline">No members yet.</EmptyState>;
  const visible = parts.filter((part) => part.value > 0);
  return (
    <div className="segmented">
      <div
        className="segmented-bar"
        role="img"
        aria-label={`${label}: ${parts.map((part) => `${part.label} ${part.value} (${Math.round((part.value / total) * 100)}%)`).join(', ')}`}
      >
        {visible.map((part) => {
          const share = part.value / total;
          return (
            <span
              key={part.label}
              className={`segmented-part ink-${part.ink}`}
              style={{ flexGrow: part.value, background: part.color }}
              title={`${part.label}: ${part.value} (${Math.round(share * 100)}%)`}
            >
              {share >= 0.12 && <span>{Math.round(share * 100)}%</span>}
            </span>
          );
        })}
      </div>
      <ul className="chart-legend">
        {parts.map((part) => (
          <li key={part.label}>
            <span className="chart-swatch" style={{ background: part.color }} aria-hidden="true" />
            {part.label} <strong>{part.value.toLocaleString()}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
