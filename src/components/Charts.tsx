import { useId, useState } from 'react';
import './Charts.css';

/* Shared chart pieces for the admin overview. Colours are validated (see Charts.css). */

export type Series<K extends string> = { key: K; label: string; color: string };

function niceMax(value: number) {
  if (value <= 4) return 4;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  for (const step of [1, 2, 2.5, 5, 10]) if (step * magnitude >= value) return step * magnitude;
  return 10 * magnitude;
}

function ticksFor(max: number) {
  const step = max / 4;
  return [0, 1, 2, 3, 4].map((index) => Math.round(step * index));
}

/**
 * Stacked columns (weekly by default) with a per-column tooltip, a legend (when there's more
 * than one series) and a table view. For daily data, label every few columns with `labelEvery`.
 */
export function StackedColumns<K extends string>({
  title,
  data,
  series,
  labelFor,
  labelEvery = 1,
  periodLabel = 'Week of',
  titleFor,
  notesFor,
}: {
  title: string;
  data: (Record<K, number> & { weekStart: string })[];
  series: Series<K>[];
  labelFor: (weekStart: string) => string;
  /** Show an axis label on every nth column (and always the last). */
  labelEvery?: number;
  /** Heading for the first table column. */
  periodLabel?: string;
  /** Tooltip heading for a column; defaults to "Week of …". */
  titleFor?: (weekStart: string) => string;
  /** Extra lines for a column's tooltip, e.g. a related count. */
  notesFor?: (index: number) => string[];
}) {
  const id = useId();
  const [active, setActive] = useState<number | null>(null);
  const [showTable, setShowTable] = useState(false);
  const totals = data.map((row) => series.reduce((sum, item) => sum + row[item.key], 0));
  const max = niceMax(Math.max(0, ...totals));
  const ticks = ticksFor(max);
  const width = 640;
  const height = 220;
  const pad = { top: 12, right: 8, bottom: 28, left: 32 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const band = plotW / data.length;
  const barW = Math.min(24, band * 0.5);
  const y = (value: number) => pad.top + plotH - (value / max) * plotH;
  const GAP = 2;

  return (
    <figure className="chart" aria-labelledby={`${id}-title`}>
      <figcaption className="chart-head">
        <span id={`${id}-title`} className="sr-only">
          {title}
        </span>
        {series.length > 1 ? (
          <ul className="chart-legend">
            {series.map((item) => (
              <li key={item.key}>
                <span
                  className="chart-swatch"
                  style={{ background: item.color }}
                  aria-hidden="true"
                />
                {item.label}
              </li>
            ))}
          </ul>
        ) : (
          <span />
        )}
        <button
          className="chart-toggle"
          type="button"
          aria-pressed={showTable}
          onClick={() => setShowTable((value) => !value)}
        >
          {showTable ? 'Show chart' : 'Show table'}
        </button>
      </figcaption>
      {showTable ? (
        <div className="chart-table-wrap">
          <table className="chart-table">
            <thead>
              <tr>
                <th scope="col">{periodLabel}</th>
                {series.map((item) => (
                  <th scope="col" key={item.key}>
                    {item.label}
                  </th>
                ))}
                <th scope="col">Total</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row, index) => (
                <tr key={row.weekStart}>
                  <th scope="row">{labelFor(row.weekStart)}</th>
                  {series.map((item) => (
                    <td key={item.key}>{row[item.key]}</td>
                  ))}
                  <td>{totals[index]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="chart-plot" onPointerLeave={() => setActive(null)}>
          <svg
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label={`${title}. ${data.map((row, index) => `${labelFor(row.weekStart)}: ${totals[index]}`).join('; ')}`}
          >
            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  className="chart-grid"
                  x1={pad.left}
                  x2={width - pad.right}
                  y1={y(tick)}
                  y2={y(tick)}
                />
                <text
                  className="chart-axis"
                  x={pad.left - 8}
                  y={y(tick)}
                  dy="0.32em"
                  textAnchor="end"
                >
                  {tick.toLocaleString()}
                </text>
              </g>
            ))}
            {data.map((row, index) => {
              const x = pad.left + band * index + (band - barW) / 2;
              let base = y(0);
              const visible = series.filter((item) => row[item.key] > 0);
              return (
                <g key={row.weekStart} className={active === index ? 'is-active' : undefined}>
                  {visible.map((item, position) => {
                    const h = (row[item.key] / max) * plotH;
                    const top = base - h;
                    const isTop = position === visible.length - 1;
                    const drawH = Math.max(0, h - (position > 0 ? GAP : 0));
                    const rect = (
                      <path
                        key={item.key}
                        fill={item.color}
                        d={
                          isTop
                            ? `M${x},${base - (position > 0 ? GAP : 0)} V${top + Math.min(4, drawH)} Q${x},${top} ${x + Math.min(4, barW / 2)},${top} H${x + barW - Math.min(4, barW / 2)} Q${x + barW},${top} ${x + barW},${top + Math.min(4, drawH)} V${base - (position > 0 ? GAP : 0)} Z`
                            : `M${x},${base - (position > 0 ? GAP : 0)} V${top} H${x + barW} V${base - (position > 0 ? GAP : 0)} Z`
                        }
                      />
                    );
                    base = top;
                    return rect;
                  })}
                  {(index === data.length - 1 || active === index) && totals[index] > 0 && (
                    <text
                      className="chart-value"
                      x={x + barW / 2}
                      y={y(totals[index]) - 6}
                      textAnchor="middle"
                    >
                      {totals[index]}
                    </text>
                  )}
                  {(index % labelEvery === 0 || index === data.length - 1) && (
                    <text
                      className="chart-axis"
                      x={x + barW / 2}
                      y={height - 8}
                      textAnchor="middle"
                    >
                      {labelFor(row.weekStart)}
                    </text>
                  )}
                  <rect
                    className="chart-hit"
                    x={pad.left + band * index}
                    y={pad.top}
                    width={band}
                    height={plotH}
                    tabIndex={0}
                    aria-label={`${labelFor(row.weekStart)}: ${series.map((item) => `${item.label} ${row[item.key]}`).join(', ')}`}
                    onPointerEnter={() => setActive(index)}
                    onFocus={() => setActive(index)}
                    onBlur={() => setActive(null)}
                  />
                </g>
              );
            })}
          </svg>
          {active !== null && (
            <div
              className="chart-tooltip"
              role="status"
              style={{
                left: `${((pad.left + band * active + band / 2) / width) * 100}%`,
              }}
            >
              <p className="chart-tooltip-title">
                {titleFor
                  ? titleFor(data[active].weekStart)
                  : `Week of ${labelFor(data[active].weekStart)}`}
              </p>
              {series.map((item) => (
                <p key={item.key}>
                  <span
                    className="chart-line-key"
                    style={{ background: item.color }}
                    aria-hidden="true"
                  />
                  <strong>{data[active][item.key]}</strong> {item.label}
                </p>
              ))}
              {notesFor?.(active).map((note) => (
                <p key={note} className="chart-tooltip-note">
                  {note}
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </figure>
  );
}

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
  if (total === 0) return <p className="chart-empty">{emptyText}</p>;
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
  if (total === 0) return <p className="chart-empty">No members yet.</p>;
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
