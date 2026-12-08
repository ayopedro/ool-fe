import type { ColumnRow, Series } from './chartScale';

export function ChartTooltip<K extends string>({
  row,
  series,
  left,
  title,
  notes,
}: {
  row: ColumnRow<K>;
  series: Series<K>[];
  left: string;
  title: string;
  notes?: string[];
}) {
  return (
    <div className="chart-tooltip" role="status" style={{ left }}>
      <p className="chart-tooltip-title">{title}</p>
      {series.map((item) => (
        <p key={item.key}>
          <span className="chart-line-key" style={{ background: item.color }} aria-hidden="true" />
          <strong>{row[item.key]}</strong> {item.label}
        </p>
      ))}
      {notes?.map((note) => (
        <p key={note} className="chart-tooltip-note">
          {note}
        </p>
      ))}
    </div>
  );
}
