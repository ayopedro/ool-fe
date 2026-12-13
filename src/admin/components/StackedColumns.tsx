import { useId, useLayoutEffect, useRef, useState } from 'react';
import { ChartTable } from './ChartTable';
import { ChartTooltip } from './ChartTooltip';
import { type ColumnRow, type Series, niceMax, segmentPath, ticksFor } from './chartScale';

/* Shared chart pieces for the admin overview. Colours are validated (see Charts.css). */

export type { Series };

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
  data: ColumnRow<K>[];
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
  const scroller = useRef<HTMLDivElement>(null);
  // On a narrow screen the chart scrolls sideways; start at the newest columns.
  useLayoutEffect(() => {
    const element = scroller.current;
    if (element) element.scrollLeft = element.scrollWidth;
  }, [showTable, data.length]);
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
        <ChartTable
          data={data}
          series={series}
          totals={totals}
          labelFor={labelFor}
          periodLabel={periodLabel}
        />
      ) : (
        <div className="chart-scroll" ref={scroller}>
          <div className="chart-plot" onPointerLeave={() => setActive(null)}>
            {/* The y-axis is its own column so it stays in view while the bars scroll. */}
            <svg
              className="chart-yaxis"
              viewBox={`0 0 ${pad.left} ${height}`}
              style={{ width: `${(pad.left / width) * 100}%` }}
              aria-hidden="true"
            >
              {ticks.map((tick) => (
                <text
                  key={tick}
                  className="chart-axis"
                  x={pad.left - 8}
                  y={y(tick)}
                  dy="0.32em"
                  textAnchor="end"
                >
                  {tick.toLocaleString()}
                </text>
              ))}
            </svg>
            <svg
              viewBox={`${pad.left} 0 ${width - pad.left} ${height}`}
              style={{ width: `${((width - pad.left) / width) * 100}%` }}
              role="img"
              aria-label={`${title}. ${data.map((row, index) => `${labelFor(row.weekStart)}: ${totals[index]}`).join('; ')}`}
            >
              {ticks.map((tick) => (
                <line
                  key={tick}
                  className="chart-grid"
                  x1={pad.left}
                  x2={width - pad.right}
                  y1={y(tick)}
                  y2={y(tick)}
                />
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
                      const rect = (
                        <path
                          key={item.key}
                          fill={item.color}
                          d={segmentPath(x, base, top, barW, position, isTop)}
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
                        // The first date starts at its bar, so the y-axis column doesn't cover it.
                        x={index === 0 ? x : x + barW / 2}
                        y={height - 8}
                        textAnchor={index === 0 ? 'start' : 'middle'}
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
              <ChartTooltip
                row={data[active]}
                series={series}
                left={`${((pad.left + band * active + band / 2) / width) * 100}%`}
                title={
                  titleFor
                    ? titleFor(data[active].weekStart)
                    : `Week of ${labelFor(data[active].weekStart)}`
                }
                notes={notesFor?.(active)}
              />
            )}
          </div>
        </div>
      )}
    </figure>
  );
}
